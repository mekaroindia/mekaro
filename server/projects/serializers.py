from rest_framework import serializers
from backend.storage import ensure_https_url
from .models import ProjectRequest, MekaroProject, ProjectFile

class ProjectRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectRequest
        fields = '__all__'


class ProjectFileSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = ProjectFile
        fields = [
            'id', 'project', 'file', 'file_url', 'file_name',
            'file_type', 'file_size', 'description', 'download_count', 'uploaded_at'
        ]
        read_only_fields = ['id', 'download_count', 'uploaded_at']

    def get_file_url(self, obj):
        if not obj.file:
            return None
        request = self.context.get('request')
        url = request.build_absolute_uri(obj.file.url) if request else obj.file.url
        return ensure_https_url(url)


class MekaroProjectSerializer(serializers.ModelSerializer):
    files = ProjectFileSerializer(many=True, read_only=True)
    cover_image_url = serializers.SerializerMethodField()
    file_count = serializers.SerializerMethodField()

    class Meta:
        model = MekaroProject
        fields = [
            'id', 'title', 'category', 'description', 'cover_image', 'cover_image_url',
            'youtube_url', 'github_url', 'live_demo_url', 'status', 'is_featured',
            'files', 'file_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_cover_image_url(self, obj):
        if not obj.cover_image:
            return None
        request = self.context.get('request')
        url = request.build_absolute_uri(obj.cover_image.url) if request else obj.cover_image.url
        return ensure_https_url(url)

    def get_file_count(self, obj):
        return obj.files.count()
