import importlib
import os
from unittest import mock

from django.contrib.auth.models import User
from django.core.exceptions import ImproperlyConfigured
from django.core.files.storage import FileSystemStorage
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client, SimpleTestCase, TestCase
from django.utils.timezone import timedelta, now

from backend import settings as backend_settings
from backend.storage import ensure_https_url, get_raw_media_storage
from products.models import Category, Product
from projects.models import MekaroProject, ProjectFile
from users.models import EmailOTP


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

    def test_production_missing_razorpay_raises(self):
        with self.assertRaises(ImproperlyConfigured):
            self._reload_settings_with_env({
                "RENDER": "1",
                "SECRET_KEY": "prod-test-secret-key-value",
                "DATABASE_URL": "postgresql://postgres:pw@aws-0-ap-southeast-2.pooler.supabase.com:6543/postgres?sslmode=require",
                "CLOUDINARY_CLOUD_NAME": "demo",
                "CLOUDINARY_API_KEY": "123",
                "CLOUDINARY_API_SECRET": "secret",
            })

    def test_production_supabase_pooler_and_cloudinary_config(self):
        env_vars = {
            "RENDER": "1",
            "SECRET_KEY": "prod-test-secret-key-value",
            "DATABASE_URL": "postgresql://postgres.proj:pw@aws-0-ap-southeast-2.pooler.supabase.com:6543/postgres",
            "CLOUDINARY_CLOUD_NAME": "demo_cloud",
            "CLOUDINARY_API_KEY": "demo_key",
            "CLOUDINARY_API_SECRET": "demo_secret",
            "RAZORPAY_KEY_ID": "rzp_dummy_id",
            "RAZORPAY_KEY_SECRET": "dummy_secret",
        }
        mod = self._reload_settings_with_env(env_vars)
        db = mod.DATABASES["default"]
        self.assertFalse(mod.DEBUG)
        self.assertEqual(mod.SECRET_KEY, "prod-test-secret-key-value")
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
        project = MekaroProject.objects.create(title="Rover Bot", category="Robotics", description="Specs")
        cad_upload = SimpleUploadedFile("chassis.stl", b"solid chassis\nendsolid", content_type="application/octet-stream")
        pfile = ProjectFile(project=project, file=cad_upload)
        field = ProjectFile._meta.get_field("file")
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
