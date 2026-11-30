import os
from django.db import models
from django.dispatch import receiver
from django.db.models.signals import post_delete
from backend.storage import get_raw_media_storage

class ProjectRequest(models.Model):
    PROJECT_TYPES = [
        ('robotics', 'Robotics'),
        ('iot', 'IoT / Home Automation'),
        ('pcb', 'PCB Design'),
        ('drone', 'Drone / UAV'),
        ('other', 'Other'),
    ]

    STATUS_CHOICES = [
        ('new', 'New'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('rejected', 'Rejected'),
    ]

    name = models.CharField(max_length=255)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True, null=True) # Added phone number
    project_title = models.CharField(max_length=255)
    project_type = models.CharField(max_length=50, choices=PROJECT_TYPES)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='new')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.project_title} - {self.name}"


class MekaroProject(models.Model):
    STATUS_CHOICES = [
        ('Completed', 'Completed'),
        ('In Progress', 'In Progress'),
        ('Open Source', 'Open Source'),
        ('Featured', 'Featured'),
    ]

    title = models.CharField(max_length=255)
    category = models.CharField(max_length=100, default='Robotics')
    description = models.TextField(help_text="Detailed project summary & documentation")
    cover_image = models.ImageField(upload_to='projects/covers/', blank=True, null=True)
    youtube_url = models.URLField(max_length=500, blank=True, null=True, help_text="YouTube video link for demos/tutorials")
    github_url = models.URLField(max_length=500, blank=True, null=True, help_text="GitHub repository link")
    live_demo_url = models.URLField(max_length=500, blank=True, null=True, help_text="External demo or simulation link")
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='Completed')
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class ProjectFile(models.Model):
    FILE_TYPE_CHOICES = [
        ('PDF', 'PDF Document'),
        ('Excel', 'Excel Spreadsheet'),
        ('Word', 'Word Document'),
        ('Code', 'Source Code / Firmware'),
        ('ZIP', 'Archive / ZIP / RAR'),
        ('CAD', '3D Model / CAD / STL'),
        ('Schematic', 'Schematic / PCB / Gerber'),
        ('Image', 'Diagram / Image'),
        ('Other', 'Other File'),
    ]

    project = models.ForeignKey(MekaroProject, on_delete=models.CASCADE, related_name='files')
    file = models.FileField(upload_to='projects/files/', storage=get_raw_media_storage)
    file_name = models.CharField(max_length=255, blank=True)
    file_type = models.CharField(max_length=50, choices=FILE_TYPE_CHOICES, blank=True)
    file_size = models.CharField(max_length=50, blank=True)
    description = models.CharField(max_length=255, blank=True, null=True)
    download_count = models.PositiveIntegerField(default=0)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-uploaded_at']

    def __str__(self):
        return f"{self.file_name or self.file.name} ({self.project.title})"

    def save(self, *args, **kwargs):
        if not self.file_name and self.file:
            self.file_name = os.path.basename(self.file.name)
        
        # Auto detect type if not set or generic
        if not self.file_type and self.file:
            ext = os.path.splitext(self.file.name)[1].lower()
            if ext == '.pdf':
                self.file_type = 'PDF'
            elif ext in ['.xls', '.xlsx', '.csv', '.ods']:
                self.file_type = 'Excel'
            elif ext in ['.doc', '.docx', '.odt', '.rtf']:
                self.file_type = 'Word'
            elif ext in ['.zip', '.rar', '.7z', '.tar', '.gz', '.bz2']:
                self.file_type = 'ZIP'
            elif ext in ['.py', '.c', '.cpp', '.h', '.hpp', '.ino', '.js', '.ts', '.html', '.css', '.json', '.sh', '.bat', '.ps1', '.sql']:
                self.file_type = 'Code'
            elif ext in ['.stl', '.step', '.stp', '.obj', '.iges', '.igs']:
                self.file_type = 'CAD'
            elif ext in ['.brd', '.sch', '.kicad_pcb', '.kicad_sch', '.gerber', '.gbr', '.drl']:
                self.file_type = 'Schematic'
            elif ext in ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg']:
                self.file_type = 'Image'
            else:
                self.file_type = 'Other'

        # Auto calculate file size if not set
        if not self.file_size and self.file:
            try:
                size_bytes = self.file.size
                if size_bytes < 1024:
                    self.file_size = f"{size_bytes} B"
                elif size_bytes < 1024 * 1024:
                    self.file_size = f"{size_bytes / 1024:.1f} KB"
                elif size_bytes < 1024 * 1024 * 1024:
                    self.file_size = f"{size_bytes / (1024 * 1024):.1f} MB"
                else:
                    self.file_size = f"{size_bytes / (1024 * 1024 * 1024):.1f} GB"
            except Exception:
                pass

        super().save(*args, **kwargs)


@receiver(post_delete, sender=ProjectFile)
def delete_project_file_from_storage(sender, instance, **kwargs):
    if instance.file:
        try:
            if hasattr(instance.file, 'path') and os.path.isfile(instance.file.path):
                os.remove(instance.file.path)
        except Exception:
            pass


@receiver(post_delete, sender=MekaroProject)
def delete_mekaro_project_covers_from_storage(sender, instance, **kwargs):
    if instance.cover_image:
        try:
            if hasattr(instance.cover_image, 'path') and os.path.isfile(instance.cover_image.path):
                os.remove(instance.cover_image.path)
        except Exception:
            pass
