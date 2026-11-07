from django.contrib import admin
from .models import ProjectRequest, MekaroProject, ProjectFile

class ProjectFileInline(admin.TabularInline):
    model = ProjectFile
    extra = 1

@admin.register(MekaroProject)
class MekaroProjectAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'status', 'is_featured', 'created_at')
    list_filter = ('category', 'status', 'is_featured')
    search_fields = ('title', 'description')
    inlines = [ProjectFileInline]

@admin.register(ProjectFile)
class ProjectFileAdmin(admin.ModelAdmin):
    list_display = ('file_name', 'project', 'file_type', 'file_size', 'download_count', 'uploaded_at')
    list_filter = ('file_type', 'uploaded_at')
    search_fields = ('file_name', 'description', 'project__title')

@admin.register(ProjectRequest)
class ProjectRequestAdmin(admin.ModelAdmin):
    list_display = ('project_title', 'name', 'email', 'project_type', 'status', 'created_at')
    list_filter = ('status', 'project_type', 'created_at')
    search_fields = ('project_title', 'name', 'email', 'description')
