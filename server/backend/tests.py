import importlib
import io
import json
import os
import tempfile
from unittest import mock

import cloudinary.exceptions
import requests
from django.contrib.auth.models import User
from django.core.exceptions import ImproperlyConfigured
from django.core.files.storage import FileSystemStorage
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client, SimpleTestCase, TestCase, override_settings
from django.utils.timezone import timedelta, now
from rest_framework.test import APIClient

from backend import settings as backend_settings
from backend.storage import ensure_https_url, get_raw_media_storage, verify_cloudinary_asset
import migrate_media_to_cloudinary as media_migration
from orders.models import Order
from products.models import Category, Product, ProductImage
from projects.models import MekaroProject, ProjectFile
from users.models import EmailOTP, StaffMember
from workshops.models import Workshop, WorkshopImage


class DatabaseAndCloudinaryConfigTests(SimpleTestCase):
    """Verify production fail-fast guards and local dev fallbacks without touching prod DBs."""

    def _reload_settings_with_env(self, env_overrides):
        with mock.patch.dict(os.environ, env_overrides, clear=True):
            with mock.patch("dotenv.load_dotenv"):
                return importlib.reload(backend_settings)

    def tearDown(self):
        # Restore local default settings state after each isolated reload test
        with mock.patch.dict(os.environ, {}, clear=True):
            with mock.patch("dotenv.load_dotenv"):
                importlib.reload(backend_settings)

    def test_production_missing_database_url_raises(self):
        with self.assertRaises(ImproperlyConfigured):
            self._reload_settings_with_env({
                "RENDER": "1",
                "SECRET_KEY": "prod-test-secret-key-value",
                "CLOUDINARY_CLOUD_NAME": "demo",
                "CLOUDINARY_API_KEY": "123",
                "CLOUDINARY_API_SECRET": "secret",
                "RAZORPAY_KEY_ID": "rzp_dummy_id",
                "RAZORPAY_KEY_SECRET": "dummy_secret",
            })

    def test_production_placeholder_database_url_raises(self):
        with self.assertRaises(ImproperlyConfigured):
            self._reload_settings_with_env({
                "RENDER": "1",
                "SECRET_KEY": "prod-test-secret-key-value",
                "DATABASE_URL": "postgresql://postgres:[YOUR-PASSWORD]@aws-0-ap-southeast-2.pooler.supabase.com:6543/postgres",
                "CLOUDINARY_CLOUD_NAME": "demo",
                "CLOUDINARY_API_KEY": "123",
                "CLOUDINARY_API_SECRET": "secret",
                "RAZORPAY_KEY_ID": "rzp_dummy_id",
                "RAZORPAY_KEY_SECRET": "dummy_secret",
            })

    def test_production_missing_cloudinary_raises(self):
        with self.assertRaises(ImproperlyConfigured):
            self._reload_settings_with_env({
                "RENDER": "1",
                "SECRET_KEY": "prod-test-secret-key-value",
                "DATABASE_URL": "postgresql://postgres:pw@aws-0-ap-southeast-2.pooler.supabase.com:6543/postgres?sslmode=require",
                "RAZORPAY_KEY_ID": "rzp_dummy_id",
                "RAZORPAY_KEY_SECRET": "dummy_secret",
            })

    def test_production_missing_secret_key_raises(self):
        with self.assertRaises(ImproperlyConfigured):
            self._reload_settings_with_env({
                "RENDER": "1",
                "DATABASE_URL": "postgresql://postgres:pw@aws-0-ap-southeast-2.pooler.supabase.com:6543/postgres?sslmode=require",
                "CLOUDINARY_CLOUD_NAME": "demo",
                "CLOUDINARY_API_KEY": "123",
                "CLOUDINARY_API_SECRET": "secret",
                "RAZORPAY_KEY_ID": "rzp_dummy_id",
                "RAZORPAY_KEY_SECRET": "dummy_secret",
            })

    def test_razorpay_enabled_missing_credentials_raises(self):
        base_env = {
            "RENDER": "1",
            "SECRET_KEY": "prod-test-secret-key-value",
            "DATABASE_URL": "postgresql://postgres:pw@aws-0-ap-southeast-2.pooler.supabase.com:6543/postgres?sslmode=require",
            "CLOUDINARY_CLOUD_NAME": "demo",
            "CLOUDINARY_API_KEY": "123",
            "CLOUDINARY_API_SECRET": "secret",
            "RAZORPAY_ENABLED": "True",
        }
        with self.assertRaises(ImproperlyConfigured):
            self._reload_settings_with_env(base_env)
        with self.assertRaises(ImproperlyConfigured):
            self._reload_settings_with_env({**base_env, "RAZORPAY_KEY_ID": "rzp_dummy_id"})
        with self.assertRaises(ImproperlyConfigured):
            self._reload_settings_with_env({**base_env, "RAZORPAY_KEY_SECRET": "dummy_secret"})

    def test_production_razorpay_disabled_starts_without_credentials(self):
        base_env = {
            "RENDER": "1",
            "SECRET_KEY": "prod-test-secret-key-value",
            "DATABASE_URL": "postgresql://postgres:pw@aws-0-ap-southeast-2.pooler.supabase.com:6543/postgres?sslmode=require",
            "CLOUDINARY_CLOUD_NAME": "demo",
            "CLOUDINARY_API_KEY": "123",
            "CLOUDINARY_API_SECRET": "secret",
        }
        mod_default = self._reload_settings_with_env(base_env)
        self.assertFalse(mod_default.RAZORPAY_ENABLED)
        self.assertEqual(mod_default.RAZORPAY_KEY_ID, "")
        self.assertEqual(mod_default.RAZORPAY_KEY_SECRET, "")

        mod_explicit = self._reload_settings_with_env({**base_env, "RAZORPAY_ENABLED": "False"})
        self.assertFalse(mod_explicit.RAZORPAY_ENABLED)
        self.assertEqual(mod_explicit.RAZORPAY_KEY_ID, "")
        self.assertEqual(mod_explicit.RAZORPAY_KEY_SECRET, "")

    def test_production_supabase_pooler_and_cloudinary_config(self):
        env_vars = {
            "RENDER": "1",
            "SECRET_KEY": "prod-test-secret-key-value",
            "DATABASE_URL": "postgresql://postgres.proj:pw@aws-0-ap-southeast-2.pooler.supabase.com:6543/postgres",
            "CLOUDINARY_CLOUD_NAME": "demo_cloud",
            "CLOUDINARY_API_KEY": "demo_key",
            "CLOUDINARY_API_SECRET": "demo_secret",
            "RAZORPAY_ENABLED": "True",
            "RAZORPAY_KEY_ID": "rzp_dummy_id",
            "RAZORPAY_KEY_SECRET": "dummy_secret",
        }
        mod = self._reload_settings_with_env(env_vars)
        db = mod.DATABASES["default"]
        self.assertFalse(mod.DEBUG)
        self.assertEqual(mod.SECRET_KEY, "prod-test-secret-key-value")
        self.assertTrue(mod.RAZORPAY_ENABLED)
        self.assertEqual(mod.RAZORPAY_KEY_ID, "rzp_dummy_id")
        self.assertEqual(mod.RAZORPAY_KEY_SECRET, "dummy_secret")
        self.assertEqual(db["ENGINE"], "django.db.backends.postgresql")
        self.assertEqual(str(db["PORT"]), "6543")
        self.assertEqual(db["CONN_MAX_AGE"], 0)
        self.assertTrue(db["DISABLE_SERVER_SIDE_CURSORS"])
        self.assertEqual(db.get("OPTIONS", {}).get("sslmode"), "require")
        self.assertEqual(
            mod.STORAGES["default"]["BACKEND"],
            "cloudinary_storage.storage.MediaCloudinaryStorage",
        )
        self.assertTrue(mod.CLOUDINARY_STORAGE["SECURE"])

        from cloudinary_storage.storage import MediaCloudinaryStorage, RawMediaCloudinaryStorage
        with mock.patch.dict(os.environ, env_vars, clear=True):
            with self.settings(CLOUDINARY_STORAGE=mod.CLOUDINARY_STORAGE):
                raw_storage = get_raw_media_storage()
                self.assertIsInstance(raw_storage, RawMediaCloudinaryStorage)
                raw_url = raw_storage.url("projects/files/blueprint.pdf")
                self.assertTrue(raw_url.startswith("https://res.cloudinary.com/demo_cloud/raw/upload/"))

                img_storage = MediaCloudinaryStorage()
                img_url = img_storage.url("products/sensor.png")
                self.assertTrue(img_url.startswith("https://res.cloudinary.com/demo_cloud/image/upload/"))

    def test_local_dev_defaults_to_sqlite_and_filesystem_storage(self):
        mod1 = self._reload_settings_with_env({})
        key1 = mod1.SECRET_KEY
        mod2 = self._reload_settings_with_env({})
        key2 = mod2.SECRET_KEY
        self.assertTrue(mod2.DEBUG)
        self.assertEqual(key1, key2)
        self.assertEqual(mod2.RAZORPAY_KEY_ID, "")
        self.assertEqual(mod2.RAZORPAY_KEY_SECRET, "")
        self.assertEqual(mod2.DATABASES["default"]["ENGINE"], "django.db.backends.sqlite3")
        self.assertEqual(
            mod2.STORAGES["default"]["BACKEND"],
            "django.core.files.storage.FileSystemStorage",
        )
        with mock.patch.dict(os.environ, {}, clear=True):
            self.assertIsInstance(get_raw_media_storage(), FileSystemStorage)

        mod_env = self._reload_settings_with_env({
            "SECRET_KEY": "local-env-secret",
            "RAZORPAY_KEY_ID": "rzp_local_id",
            "RAZORPAY_KEY_SECRET": "local_secret",
        })
        self.assertEqual(mod_env.SECRET_KEY, "local-env-secret")
        self.assertEqual(mod_env.RAZORPAY_KEY_ID, "rzp_local_id")
        self.assertEqual(mod_env.RAZORPAY_KEY_SECRET, "local_secret")

    def test_ensure_https_url_helper(self):
        self.assertEqual(
            ensure_https_url("http://res.cloudinary.com/demo/image/upload/a.png"),
            "https://res.cloudinary.com/demo/image/upload/a.png",
        )
        self.assertEqual(
            ensure_https_url("http://localhost:8000/media/a.png"),
            "http://localhost:8000/media/a.png",
        )
        self.assertEqual(ensure_https_url("/media/a.png"), "/media/a.png")
        self.assertIsNone(ensure_https_url(None))


class ReadOnlyApiAndProjectFileTests(TestCase):
    """Verify public read-only endpoints and ProjectFile storage metadata behavior."""

    def setUp(self):
        self.client = Client()
        self.category = Category.objects.create(name="Sensors", slug="sensors")
        self.product = Product.objects.create(
            title="Ultrasonic Sensor HC-SR04",
            description="Distance sensor",
            price="149.00",
            stock=10,
            category=self.category,
        )

    def test_public_catalog_and_showcase_endpoints(self):
        self.assertEqual(self.client.get("/api/categories/").status_code, 200)
        prod_res = self.client.get("/api/products/")
        self.assertEqual(prod_res.status_code, 200)
        self.assertEqual(prod_res.json()["count"], 1)
        self.assertEqual(self.client.get("/api/staff/").status_code, 200)
        self.assertEqual(self.client.get("/api/workshops/").status_code, 200)
        self.assertEqual(self.client.get("/api/projects/showcase/").status_code, 200)

    def test_project_file_raw_type_detection(self):
        field = ProjectFile._meta.get_field("file")
        orig_storage = field.storage
        self.addCleanup(setattr, field, "storage", orig_storage)
        with mock.patch.dict(os.environ, {}, clear=True):
            field.storage = get_raw_media_storage()
            project = MekaroProject.objects.create(title="Rover Bot", category="Robotics", description="Specs")
            cad_upload = SimpleUploadedFile("chassis.stl", b"solid chassis\nendsolid", content_type="application/octet-stream")
            pfile = ProjectFile(project=project, file=cad_upload)
            _, _, _, kwargs = field.deconstruct()
            self.assertIs(kwargs.get("storage"), get_raw_media_storage)
            self.assertIsInstance(field.storage, FileSystemStorage)
            # Verify save metadata extraction without leaving orphaned files
            pfile.save()
            try:
                self.assertEqual(pfile.file_type, "CAD")
                self.assertEqual(pfile.file_name, "chassis.stl")
                self.assertTrue(pfile.file_size.endswith("B"))
            finally:
                if pfile.file and hasattr(pfile.file, "path") and os.path.isfile(pfile.file.path):
                    os.remove(pfile.file.path)


class AuthRegressionTests(TestCase):
    """Regression coverage for registration, OTP verification, JWT login, and password reset."""

    def setUp(self):
        self.client = Client()

    def test_register_verify_otp_login_and_password_reset(self):
        with mock.patch("users.views.send_email_async"):
            reg = self.client.post(
                "/api/register/",
                {
                    "username": "reg_test_user",
                    "email": "reg_test_user@example.com",
                    "password": "Password123!",
                    "first_name": "Reg",
                    "last_name": "Tester",
                },
                content_type="application/json",
            )
            self.assertEqual(reg.status_code, 201)

            user = User.objects.get(username="reg_test_user")
            self.assertFalse(user.is_active)
            otp_rec = EmailOTP.objects.get(user=user)

            verify = self.client.post(
                "/api/verify-otp/",
                {"email": "reg_test_user@example.com", "otp": otp_rec.otp_code},
                content_type="application/json",
            )
            self.assertEqual(verify.status_code, 200)
            access_token = verify.json()["access"]

            me = self.client.get("/api/user/", HTTP_AUTHORIZATION=f"Bearer {access_token}")
            self.assertEqual(me.status_code, 200)
            self.assertEqual(me.json()["username"], "reg_test_user")

            reset_req = self.client.post(
                "/api/password-reset/request/",
                {"username_or_email": "reg_test_user@example.com"},
                content_type="application/json",
            )
            self.assertEqual(reset_req.status_code, 200)
            reset_otp = EmailOTP.objects.get(user=user)
            reset_otp.created_at = now() - timedelta(minutes=2)
            reset_otp.save()

            reset_verify = self.client.post(
                "/api/password-reset/verify/",
                {"email": "reg_test_user@example.com", "otp": reset_otp.otp_code},
                content_type="application/json",
            )
            self.assertEqual(reset_verify.status_code, 200)
            reset_token = reset_verify.json()["access"]

            confirm = self.client.post(
                "/api/password-reset/confirm/",
                {"new_password": "NewPassword456!"},
                content_type="application/json",
                HTTP_AUTHORIZATION=f"Bearer {reset_token}",
            )
            self.assertEqual(confirm.status_code, 200)

            login = self.client.post(
                "/api/login/",
                {"username": "reg_test_user", "password": "NewPassword456!"},
                content_type="application/json",
            )
            self.assertEqual(login.status_code, 200)
            self.assertIn("access", login.json())


class CloudinaryVerificationAndMigrationTests(TestCase):
    """Verify genuine Cloudinary existence checks, dry-run safety, and idempotent migration."""

    CLOUDINARY_ENV = {
        "CLOUDINARY_CLOUD_NAME": "demo_cloud",
        "CLOUDINARY_API_KEY": "demo_key",
        "CLOUDINARY_API_SECRET": "demo_secret",
    }

    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp_dir.cleanup)
        self.media_root = self.temp_dir.name
        self.cat = Category.objects.create(name="Sensors", slug="sensors")
        self.product = Product.objects.create(
            title="IMU Module",
            description="6-axis sensor",
            price="299.00",
            stock=5,
            category=self.cat,
            images=[],
        )

    def _create_local_file(self, rel_path, content=b"sample-bytes"):
        full_path = os.path.join(self.media_root, *rel_path.split("/"))
        os.makedirs(os.path.dirname(full_path), exist_ok=True)
        with open(full_path, "wb") as fh:
            fh.write(content)
        return full_path

    def test_verify_existing_image_and_raw_assets(self):
        def fake_resource(public_id, resource_type="image", **kwargs):
            return {
                "public_id": public_id,
                "resource_type": resource_type,
                "secure_url": f"https://res.cloudinary.com/demo_cloud/{resource_type}/upload/v1/{public_id}",
            }

        head_ok = mock.Mock(status_code=200)
        with mock.patch.dict(os.environ, self.CLOUDINARY_ENV):
            with mock.patch("cloudinary.api.resource", side_effect=fake_resource) as mock_res:
                with mock.patch("backend.storage.requests.head", return_value=head_ok):
                    img_result = verify_cloudinary_asset("products/imu.png", resource_type="image")
                    raw_result = verify_cloudinary_asset("projects/files/cad.stl", resource_type="raw")

        self.assertEqual(img_result["status"], "exists")
        self.assertTrue(img_result["exists"])
        self.assertEqual(img_result["resource_type"], "image")
        self.assertEqual(img_result["delivery_status"], 200)

        self.assertEqual(raw_result["status"], "exists")
        self.assertTrue(raw_result["exists"])
        self.assertEqual(raw_result["resource_type"], "raw")
        self.assertEqual(raw_result["public_id"], "media/projects/files/cad.stl")
        mock_res.assert_any_call("media/products/imu", resource_type="image")
        mock_res.assert_any_call("media/projects/files/cad.stl", resource_type="raw")

    def test_verify_missing_asset_and_generated_url_for_nonexistent_asset(self):
        local_cat = self._create_local_file("categories/sensors.png", b"png-bytes")
        Category.objects.filter(pk=self.cat.pk).update(image="categories/sensors.png")
        self.cat.refresh_from_db()

        with mock.patch.dict(os.environ, self.CLOUDINARY_ENV):
            with override_settings(
                MEDIA_ROOT=self.media_root,
                CLOUDINARY_STORAGE={
                    "CLOUD_NAME": "demo_cloud",
                    "API_KEY": "demo_key",
                    "API_SECRET": "demo_secret",
                    "SECURE": True,
                    "SECURE_URLS": True,
                },
            ):
                from cloudinary_storage.storage import MediaCloudinaryStorage

                generated_url = MediaCloudinaryStorage().url(self.cat.image.name)
                self.assertTrue(generated_url.startswith("https://res.cloudinary.com/demo_cloud/image/upload/"))

                with mock.patch(
                    "cloudinary.api.resource",
                    side_effect=cloudinary.exceptions.NotFound("Resource not found"),
                ):
                    direct_check = verify_cloudinary_asset(generated_url, resource_type="image")
                    self.assertEqual(direct_check["status"], "missing")
                    self.assertFalse(direct_check["exists"])

                    with mock.patch("cloudinary.uploader.upload") as mock_upload:
                        report = media_migration.audit_media(check_delivery=True)

        mock_upload.assert_not_called()
        self.assertEqual(report["summary"]["already_in_cloudinary"], 0)
        self.assertEqual(report["summary"]["needs_upload"], 1)
        self.assertEqual(report["records"][0]["action"], "needs_upload")
        self.assertEqual(report["records"][0]["local_path"], os.path.abspath(local_cat))

    def test_verify_api_authentication_failure_is_not_treated_as_missing(self):
        self._create_local_file("categories/sensors.png", b"png-bytes")
        Category.objects.filter(pk=self.cat.pk).update(image="categories/sensors.png")

        with mock.patch.dict(os.environ, self.CLOUDINARY_ENV):
            with override_settings(MEDIA_ROOT=self.media_root):
                with mock.patch(
                    "cloudinary.api.resource",
                    side_effect=cloudinary.exceptions.AuthorizationRequired("Invalid credentials"),
                ):
                    check = verify_cloudinary_asset("categories/sensors.png", resource_type="image")
                    self.assertEqual(check["status"], "error")
                    self.assertIsNone(check["exists"])
                    self.assertEqual(check["error_kind"], "auth")

                    with mock.patch("cloudinary.uploader.upload") as mock_upload:
                        exec_result = media_migration.execute_migration(rollback_file=False)

        mock_upload.assert_not_called()
        self.assertTrue(exec_result["aborted"])
        self.assertEqual(exec_result["uploaded_count"], 0)
        self.assertEqual(exec_result["dry_run"]["summary"]["errors"], 1)
        self.cat.refresh_from_db()
        self.assertEqual(self.cat.image.name, "categories/sensors.png")

    def test_verify_network_failure_during_api_and_delivery_is_not_treated_as_missing(self):
        with mock.patch.dict(os.environ, self.CLOUDINARY_ENV):
            with mock.patch(
                "cloudinary.api.resource",
                side_effect=cloudinary.exceptions.GeneralError("Socket Error: timed out"),
            ):
                api_net = verify_cloudinary_asset("categories/sensors.png", resource_type="image")
                self.assertEqual(api_net["status"], "error")
                self.assertIsNone(api_net["exists"])
                self.assertEqual(api_net["error_kind"], "network")

            with mock.patch(
                "cloudinary.api.resource",
                return_value={
                    "public_id": "media/categories/sensors",
                    "resource_type": "image",
                    "secure_url": "https://res.cloudinary.com/demo_cloud/image/upload/v1/media/categories/sensors",
                },
            ):
                with mock.patch(
                    "backend.storage.requests.head",
                    side_effect=requests.exceptions.ConnectionError("DNS failure"),
                ):
                    head_net = verify_cloudinary_asset("categories/sensors.png", resource_type="image")
                    self.assertEqual(head_net["status"], "error")
                    self.assertIsNone(head_net["exists"])
                    self.assertEqual(head_net["error_kind"], "network")

    def test_dry_run_audits_duplicates_raw_files_and_legacy_jsonfield_without_db_writes(self):
        self._create_local_file("products/imu.png", b"imu-image")
        self._create_local_file("projects/files/firmware.zip", b"zip-bytes")
        self._create_local_file("staff/hari.jpg", b"staff-photo")
        self._create_local_file("workshop_images/ws.png", b"ws-photo")

        pimg1 = ProductImage.objects.create(product=self.product, image="products/imu.png")
        pimg2 = ProductImage.objects.create(product=self.product, image="products/imu.png")
        staff = StaffMember.objects.create(name="Hari", role="Mentor", image="staff/hari.jpg")
        ws = Workshop.objects.create(title="Drone Lab", description="Build", date="2026-11-30", location="Chennai")
        ws_img = WorkshopImage.objects.create(workshop=ws, image="workshop_images/ws.png")
        proj = MekaroProject.objects.create(title="AutoBot", category="Robotics", description="Docs")
        pfile = ProjectFile.objects.create(project=proj, file="projects/files/firmware.zip")

        # Legacy JSONField contains both relative /media/ paths and a regular HTTPS URL
        self.product.images = [
            "/media/products/legacy_a.png",
            "media/products/imu.png",
            "https://cdn.example.com/already-external.png",
        ]
        self.product.save(update_fields=["images"])

        def fake_resource(public_id, resource_type="image", **kwargs):
            if public_id == "media/staff/hari":
                return {
                    "public_id": "media/staff/hari",
                    "resource_type": "image",
                    "secure_url": "https://res.cloudinary.com/demo_cloud/image/upload/v1/media/staff/hari",
                }
            raise cloudinary.exceptions.NotFound("Not found")

        with mock.patch.dict(os.environ, self.CLOUDINARY_ENV):
            with override_settings(MEDIA_ROOT=self.media_root):
                with mock.patch("cloudinary.api.resource", side_effect=fake_resource):
                    with mock.patch("backend.storage.requests.head", return_value=mock.Mock(status_code=200)):
                        with mock.patch("cloudinary.uploader.upload") as mock_upload:
                            stdout = io.StringIO()
                            with mock.patch("sys.stdout", stdout):
                                exit_code = media_migration.main(["--dry-run"])

        mock_upload.assert_not_called()
        self.assertEqual(exit_code, 0)
        output_text = stdout.getvalue()
        self.assertIn("Mode: DRY-RUN (read-only)", output_text)
        self.assertIn("Legacy Product.images JSONField Relative /media/ Paths", output_text)
        self.assertIn("Duplicate References:", output_text)

        # Zero DB modifications during dry-run
        pimg1.refresh_from_db()
        pimg2.refresh_from_db()
        staff.refresh_from_db()
        ws_img.refresh_from_db()
        pfile.refresh_from_db()
        self.product.refresh_from_db()
        self.assertEqual(pimg1.image.name, "products/imu.png")
        self.assertEqual(pimg2.image.name, "products/imu.png")
        self.assertEqual(staff.image.name, "staff/hari.jpg")
        self.assertEqual(ws_img.image.name, "workshop_images/ws.png")
        self.assertEqual(pfile.file.name, "projects/files/firmware.zip")
        self.assertEqual(
            self.product.images,
            [
                "/media/products/legacy_a.png",
                "media/products/imu.png",
                "https://cdn.example.com/already-external.png",
            ],
        )

    def test_execute_deduplicates_uploads_preserves_fields_and_writes_rollback_record(self):
        local_img = self._create_local_file("products/imu.png", b"imu-image")
        pimg1 = ProductImage.objects.create(product=self.product, image="products/imu.png")
        pimg2 = ProductImage.objects.create(product=self.product, image="products/imu.png")
        self.product.images = ["/media/products/legacy_only.png"]
        self.product.save(update_fields=["images"])

        rollback_path = os.path.join(self.temp_dir.name, "rollback.json")
        uploaded_names = []

        def fake_save(self_field, name, content, save=False):
            uploaded_names.append(name)
            stored = "media/products/imu_uploaded"
            setattr(self_field.instance, self_field.field.attname, stored)

        with mock.patch.dict(os.environ, self.CLOUDINARY_ENV):
            with override_settings(MEDIA_ROOT=self.media_root):
                with mock.patch(
                    "cloudinary.api.resource",
                    side_effect=cloudinary.exceptions.NotFound("Not found"),
                ):
                    with mock.patch("django.db.models.fields.files.FieldFile.save", new=fake_save):
                        result = media_migration.execute_migration(
                            check_delivery=True,
                            rollback_file=rollback_path,
                        )

        self.assertFalse(result["aborted"])
        self.assertEqual(result["uploaded_count"], 1)
        self.assertEqual(result["reused_count"], 1)
        self.assertEqual(result["updated_count"], 2)
        self.assertEqual(uploaded_names, ["imu.png"])

        # Local source file preserved untouched
        self.assertTrue(os.path.isfile(local_img))

        # DB image fields updated; legacy JSONField and Product title preserved
        pimg1.refresh_from_db()
        pimg2.refresh_from_db()
        self.product.refresh_from_db()
        self.assertEqual(pimg1.image.name, "media/products/imu_uploaded")
        self.assertEqual(pimg2.image.name, "media/products/imu_uploaded")
        self.assertEqual(self.product.title, "IMU Module")
        self.assertEqual(self.product.images, ["/media/products/legacy_only.png"])

        # Rollback record persisted
        self.assertTrue(os.path.isfile(rollback_path))
        with open(rollback_path, "r", encoding="utf-8") as fh:
            rollback_data = json.load(fh)
        self.assertEqual(len(rollback_data["records"]), 2)
        self.assertEqual(rollback_data["records"][0]["previous_value"], "products/imu.png")
        self.assertEqual(rollback_data["records"][0]["new_value"], "media/products/imu_uploaded")
        self.assertFalse(rollback_data["records"][0]["deduplicated_reuse"])
        self.assertTrue(rollback_data["records"][1]["deduplicated_reuse"])

        # Idempotent re-run performs zero uploads when assets now verify as existing
        def fake_existing(public_id, resource_type="image", **kwargs):
            return {
                "public_id": public_id,
                "resource_type": resource_type,
                "secure_url": f"https://res.cloudinary.com/demo_cloud/{resource_type}/upload/v1/{public_id}",
            }

        with mock.patch.dict(os.environ, self.CLOUDINARY_ENV):
            with override_settings(MEDIA_ROOT=self.media_root):
                with mock.patch("cloudinary.api.resource", side_effect=fake_existing):
                    with mock.patch("backend.storage.requests.head", return_value=mock.Mock(status_code=200)):
                        second_run = media_migration.execute_migration(rollback_file=False)

        self.assertFalse(second_run["aborted"])
        self.assertEqual(second_run["uploaded_count"], 0)
        self.assertEqual(second_run["updated_count"], 0)


class RazorpayOptionalCheckoutTests(TestCase):
    """Verify online Razorpay gating and intact COD order flow across enabled/disabled modes."""

    def setUp(self):
        self.user = User.objects.create_user(
            username="checkout_user",
            email="checkout@example.com",
            password="Password123!",
            first_name="Checkout",
        )
        self.api_client = APIClient()
        self.api_client.force_authenticate(user=self.user)
        self.category = Category.objects.create(name="Motors", slug="motors")
        self.product = Product.objects.create(
            title="DC Gear Motor",
            description="12V motor",
            price="450.00",
            stock=10,
            category=self.category,
        )
        self.shipping = {
            "full_name": "Checkout User",
            "address_line1": "123 Robotics St",
            "city": "Chennai",
            "state": "TN",
            "pincode": "600001",
            "phone": "9876543210",
        }

    def test_razorpay_disabled_rejects_online_payment_and_preserves_cod(self):
        with override_settings(RAZORPAY_ENABLED=False, RAZORPAY_KEY_ID="", RAZORPAY_KEY_SECRET=""):
            with mock.patch("orders.views.razorpay.Client") as mock_rzp_client:
                init_res = self.api_client.post(
                    "/api/orders/pay/initiate/",
                    {"amount": 450},
                    format="json",
                )
                self.assertEqual(init_res.status_code, 503)
                self.assertFalse(init_res.json()["razorpay_enabled"])
                self.assertIn("disabled", init_res.json()["error"].lower())

                verify_res = self.api_client.post(
                    "/api/orders/pay/verify/",
                    {
                        "razorpay_order_id": "order_123",
                        "razorpay_payment_id": "pay_123",
                        "razorpay_signature": "sig_123",
                        "items": [{"product_id": self.product.id, "qty": 1}],
                        "total_amount": "450.00",
                        "shipping_address": self.shipping,
                    },
                    format="json",
                )
                self.assertEqual(verify_res.status_code, 503)
                self.assertFalse(verify_res.json()["razorpay_enabled"])

                online_create_res = self.api_client.post(
                    "/api/orders/create/",
                    {
                        "items": [{"product_id": self.product.id, "qty": 1}],
                        "total_amount": "450.00",
                        "shipping_address": self.shipping,
                        "payment_method": "ONLINE",
                    },
                    format="json",
                )
                self.assertEqual(online_create_res.status_code, 503)

                mock_rzp_client.assert_not_called()

            with mock.patch("orders.views.send_email_async"):
                cod_res = self.api_client.post(
                    "/api/orders/create/",
                    {
                        "items": [{"product_id": self.product.id, "qty": 2}],
                        "total_amount": "900.00",
                        "shipping_address": self.shipping,
                        "payment_method": "COD",
                    },
                    format="json",
                )

        self.assertEqual(cod_res.status_code, 200)
        self.assertTrue(cod_res.json()["success"])
        order = Order.objects.get(id=cod_res.json()["order_id"])
        self.assertEqual(order.payment_method, "COD")
        self.assertEqual(order.status, "pending")
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 8)

    def test_razorpay_enabled_allows_online_checkout_flow(self):
        with override_settings(
            RAZORPAY_ENABLED=True,
            RAZORPAY_KEY_ID="rzp_test_enabled_id",
            RAZORPAY_KEY_SECRET="test_enabled_secret",
        ):
            mock_client = mock.Mock()
            mock_client.order.create.return_value = {
                "id": "order_rzp_001",
                "amount": 45000,
                "currency": "INR",
            }
            mock_client.utility.verify_payment_signature.return_value = True

            with mock.patch("orders.views.razorpay.Client", return_value=mock_client):
                init_res = self.api_client.post(
                    "/api/orders/pay/initiate/",
                    {"amount": 450},
                    format="json",
                )
                self.assertEqual(init_res.status_code, 200)
                self.assertEqual(init_res.json()["id"], "order_rzp_001")
                self.assertEqual(init_res.json()["keyId"], "rzp_test_enabled_id")

                with mock.patch("orders.views.send_email_async"):
                    verify_res = self.api_client.post(
                        "/api/orders/pay/verify/",
                        {
                            "razorpay_order_id": "order_rzp_001",
                            "razorpay_payment_id": "pay_rzp_001",
                            "razorpay_signature": "valid_sig",
                            "items": [{"product_id": self.product.id, "qty": 1}],
                            "total_amount": "450.00",
                            "shipping_address": self.shipping,
                        },
                        format="json",
                    )

        self.assertEqual(verify_res.status_code, 200)
        self.assertTrue(verify_res.json()["success"])
        order = Order.objects.get(id=verify_res.json()["order_id"])
        self.assertEqual(order.payment_method, "ONLINE")
        self.assertEqual(order.status, "paid")
        self.assertEqual(order.razorpay_order_id, "order_rzp_001")
        self.assertEqual(order.razorpay_payment_id, "pay_rzp_001")
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 9)


class EnquiryEmailTemplateTests(TestCase):
    """Verify category-specific HTML email templates and dual dispatch for /api/enquiries/."""

    def setUp(self):
        self.api_client = APIClient()

    def test_enquiry_dispatches_respective_html_templates_per_requirement_type(self):
        from django.utils.html import escape

        cases = [
            (
                "Robotics Laboratory Setup",
                "Mekaro India — Robotics Laboratory Consultation Received",
                "LAB SETUP CONSULTATION",
                "Room &amp; Batch Scoping",
            ),
            (
                "STEM Curriculum Partnership",
                "Mekaro India — STEM Curriculum Partnership Received",
                "STEM PARTNERSHIP",
                "Grade &amp; Track Alignment",
            ),
            (
                "School Institutional Partnership",
                "Mekaro India — Institutional Partnership Request Received",
                "INSTITUTIONAL PARTNERSHIP",
                "Custom Proposal &amp; Roadmap",
            ),
            (
                "Projects & Prototyping Support",
                "Mekaro India — Projects & Prototyping Enquiry Received",
                "PROJECTS & PROTOTYPING",
                "Explore Projects",
            ),
        ]

        for req_type, expected_subject, expected_badge, expected_marker in cases:
            with self.subTest(requirement_type=req_type):
                with mock.patch("enquiries.views.send_email_async") as mock_send:
                    res = self.api_client.post(
                        "/api/enquiries/",
                        {
                            "name": "Principal Rao",
                            "email": "rao@school.edu",
                            "phone": "9876543210",
                            "organization": "Greenfield School | City: Chennai",
                            "requirement_type": req_type,
                            "message": f"[{req_type}] Requesting consultation for our campus.",
                        },
                        format="json",
                    )

                self.assertEqual(res.status_code, 201)
                self.assertEqual(mock_send.call_count, 2)

                admin_msg = mock_send.call_args_list[0].args[0]
                user_msg = mock_send.call_args_list[1].args[0]

                self.assertEqual(admin_msg.to, ["mekaro.india@gmail.com"])
                self.assertEqual(admin_msg.reply_to, ["rao@school.edu"])
                self.assertIn(expected_badge, admin_msg.subject)
                admin_html = next(c for c, m in admin_msg.alternatives if m == "text/html")
                self.assertIn("Greenfield School", admin_html)
                self.assertIn("Requesting consultation for our campus.", admin_html)
                self.assertIn("https://mekaro.in/mekaro_logo.png", admin_html)

                self.assertEqual(user_msg.to, ["rao@school.edu"])
                self.assertEqual(user_msg.subject, expected_subject)
                user_html = next(c for c, m in user_msg.alternatives if m == "text/html")
                self.assertIn(expected_marker, user_html)
                self.assertIn(escape(req_type), user_html)
                self.assertIn("https://mekaro.in/mekaro_logo.png", user_html)

    def test_legacy_workshop_enquiry_without_explicit_type_uses_default_template(self):
        with mock.patch("enquiries.views.send_email_async") as mock_send:
            res = self.api_client.post(
                "/api/enquiries/",
                {
                    "name": "Faculty Lead",
                    "email": "faculty@college.edu",
                    "phone": "9988776655",
                    "organization": "Engineering College",
                    "message": "Interested in a weekend robotics workshop.",
                },
                format="json",
            )

        self.assertEqual(res.status_code, 201)
        self.assertEqual(mock_send.call_count, 2)
        user_msg = mock_send.call_args_list[1].args[0]
        self.assertEqual(user_msg.subject, "Mekaro India — Enquiry Received")
        user_html = next(c for c, m in user_msg.alternatives if m == "text/html")
        self.assertIn("Workshop &amp; General Enquiry", user_html)

