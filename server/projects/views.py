import os
from django.db import models
from django.db.models import Q, F
from django.http import FileResponse, Http404, HttpResponseRedirect
from django.core.mail import EmailMultiAlternatives
from django.conf import settings
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser, AllowAny, IsAuthenticated
from rest_framework import status

from backend.utils import send_email_async
from .models import ProjectRequest, MekaroProject, ProjectFile
from .serializers import ProjectRequestSerializer, MekaroProjectSerializer, ProjectFileSerializer


# -------------------------------------------------------------
# PROJECT REQUESTS (Legacy Client Quote Workflow)
# -------------------------------------------------------------

@api_view(['POST'])
@permission_classes([AllowAny])
def create_project_request(request):
    data = request.data
    serializer = ProjectRequestSerializer(data=data)

    if serializer.is_valid():
        try:
            project_request = serializer.save()

            # Send Email to Admin (Async via Resend API)
            subject = f"New Project Request: {project_request.project_title}"
            message = f"""
            New Project Request Received!
    
            Name: {project_request.name}
            Email: {project_request.email}
            Phone: {project_request.phone}
            Project Type: {project_request.project_type}
            
            Description:
            {project_request.description}
    
            Log in to the admin dashboard to view details.
            """
            
            email = EmailMultiAlternatives(
                subject=subject,
                body=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                to=["mekaro.india@gmail.com"]
            )
            send_email_async(email)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    else:
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def get_project_requests(request):
    requests = ProjectRequest.objects.all().order_by('-created_at')
    serializer = ProjectRequestSerializer(requests, many=True)
    return Response(serializer.data)


@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def update_project_request_status(request, pk):
    try:
        project_request = ProjectRequest.objects.get(pk=pk)
        project_request.status = request.data.get('status', project_request.status)
        project_request.save()
        return Response(ProjectRequestSerializer(project_request).data)
    except ProjectRequest.DoesNotExist:
        return Response({'error': 'Request not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def delete_project_request(request, pk):
    try:
        project_request = ProjectRequest.objects.get(pk=pk)
        project_request.delete()
        return Response({'message': 'Request deleted successfully'})
    except ProjectRequest.DoesNotExist:
        return Response({'error': 'Request not found'}, status=status.HTTP_404_NOT_FOUND)


# -------------------------------------------------------------
# MEKARO PROJECTS SHOWCASE & FILE HUB (Public & Admin CRUD)
# -------------------------------------------------------------

@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def showcase_projects_list_create(request):
    """
    GET: Public list of showcase projects with optional search & category filter.
    POST: Admin-only creation of a project with initial files and cover image.
    """
    if request.method == 'GET':
        projects = MekaroProject.objects.all().prefetch_related('files')

        search = request.query_params.get('search', '').strip()
        if search:
            projects = projects.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search) |
                Q(category__icontains=search) |
                Q(files__file_name__icontains=search)
            ).distinct()

        category = request.query_params.get('category', '').strip()
        if category and category.lower() != 'all':
            projects = projects.filter(category__iexact=category)

        file_type = request.query_params.get('file_type', '').strip()
        if file_type and file_type.lower() != 'all':
            projects = projects.filter(files__file_type__iexact=file_type).distinct()

        serializer = MekaroProjectSerializer(projects, many=True, context={'request': request})
        return Response(serializer.data)

    elif request.method == 'POST':
        if not (request.user and request.user.is_authenticated and request.user.is_staff):
            return Response({'error': 'Authentication required. Admin only.'}, status=status.HTTP_403_FORBIDDEN)

        title = request.data.get('title', '').strip()
        if not title:
            return Response({'error': 'Project title is required'}, status=status.HTTP_400_BAD_REQUEST)

        category = request.data.get('category', 'Robotics').strip()
        description = request.data.get('description', '').strip()
        youtube_url = request.data.get('youtube_url', '').strip() or None
        github_url = request.data.get('github_url', '').strip() or None
        live_demo_url = request.data.get('live_demo_url', '').strip() or None
        project_status = request.data.get('status', 'Completed')
        is_featured = str(request.data.get('is_featured', 'false')).lower() in ['true', '1', 'yes']

        project = MekaroProject.objects.create(
            title=title,
            category=category,
            description=description,
            youtube_url=youtube_url,
            github_url=github_url,
            live_demo_url=live_demo_url,
            status=project_status,
            is_featured=is_featured
        )

        if 'cover_image' in request.FILES:
            project.cover_image = request.FILES['cover_image']
            project.save()

        # Handle any initial attached files (supports both 'uploaded_files' and 'files' keys)
        uploaded_files = request.FILES.getlist('uploaded_files') or request.FILES.getlist('files')
        for f in uploaded_files:
            ProjectFile.objects.create(
                project=project,
                file=f,
                file_name=os.path.basename(f.name)
            )

        serializer = MekaroProjectSerializer(project, context={'request': request})
        return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PATCH', 'PUT', 'DELETE'])
@permission_classes([AllowAny])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def showcase_project_detail(request, pk):
    """
    GET: Public project detail by id.
    PATCH/PUT: Admin-only update project info / cover image.
    DELETE: Admin-only delete project and its associated files.
    """
    try:
        project = MekaroProject.objects.prefetch_related('files').get(pk=pk)
    except MekaroProject.DoesNotExist:
        return Response({'error': 'Project not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        serializer = MekaroProjectSerializer(project, context={'request': request})
        return Response(serializer.data)

    # Admin verification for mutations
    if not (request.user and request.user.is_authenticated and request.user.is_staff):
        return Response({'error': 'Admin permissions required'}, status=status.HTTP_403_FORBIDDEN)

    if request.method in ['PATCH', 'PUT']:
        if 'title' in request.data:
            project.title = request.data.get('title', project.title).strip()
        if 'category' in request.data:
            project.category = request.data.get('category', project.category).strip()
        if 'description' in request.data:
            project.description = request.data.get('description', project.description).strip()
        if 'youtube_url' in request.data:
            url = request.data.get('youtube_url', '').strip()
            project.youtube_url = url if url else None
        if 'github_url' in request.data:
            url = request.data.get('github_url', '').strip()
            project.github_url = url if url else None
        if 'live_demo_url' in request.data:
            url = request.data.get('live_demo_url', '').strip()
            project.live_demo_url = url if url else None
        if 'status' in request.data:
            project.status = request.data.get('status', project.status)
        if 'is_featured' in request.data:
            project.is_featured = str(request.data.get('is_featured')).lower() in ['true', '1', 'yes']

        if 'cover_image' in request.FILES:
            project.cover_image = request.FILES['cover_image']

        project.save()

        # Check if new files were also attached during edit
        uploaded_files = request.FILES.getlist('uploaded_files') or request.FILES.getlist('files')
        for f in uploaded_files:
            ProjectFile.objects.create(
                project=project,
                file=f,
                file_name=os.path.basename(f.name)
            )

        serializer = MekaroProjectSerializer(project, context={'request': request})
        return Response(serializer.data)

    elif request.method == 'DELETE':
        project.delete()
        return Response({'message': 'Project and all attached files deleted successfully'})


@api_view(['POST'])
@permission_classes([IsAdminUser])
@parser_classes([MultiPartParser, FormParser])
def upload_project_files(request, pk):
    """
    Admin-only: upload one or more files to an existing project.
    """
    try:
        project = MekaroProject.objects.get(pk=pk)
    except MekaroProject.DoesNotExist:
        return Response({'error': 'Project not found'}, status=status.HTTP_404_NOT_FOUND)

    uploaded_files = request.FILES.getlist('uploaded_files') or request.FILES.getlist('files') or request.FILES.getlist('file')
    if not uploaded_files and 'file' in request.FILES:
        uploaded_files = [request.FILES['file']]

    if not uploaded_files:
        return Response({'error': 'No file uploaded'}, status=status.HTTP_400_BAD_REQUEST)

    custom_name = request.data.get('file_name', '').strip()
    custom_desc = request.data.get('description', '').strip()
    custom_type = request.data.get('file_type', '').strip()

    created_files = []
    for f in uploaded_files:
        pfile = ProjectFile.objects.create(
            project=project,
            file=f,
            file_name=custom_name if (custom_name and len(uploaded_files) == 1) else os.path.basename(f.name),
            file_type=custom_type if custom_type else '',
            description=custom_desc if custom_desc else None
        )
        created_files.append(pfile)

    serializer = ProjectFileSerializer(created_files, many=True, context={'request': request})
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def delete_project_file(request, pk):
    """
    Admin-only: delete a specific project file.
    """
    try:
        project_file = ProjectFile.objects.get(pk=pk)
        project_file.delete()
        return Response({'message': 'File deleted successfully'})
    except ProjectFile.DoesNotExist:
        return Response({'error': 'File not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([AllowAny])
def download_project_file(request, pk):
    """
    Public: Increment download counter and return the file as a downloadable attachment.
    """
    try:
        project_file = ProjectFile.objects.get(pk=pk)
    except ProjectFile.DoesNotExist:
        raise Http404("File does not exist")

    # Increment download counter atomically
    ProjectFile.objects.filter(pk=pk).update(download_count=F('download_count') + 1)

    if not project_file.file:
        raise Http404("File attachment missing")

    # If file exists on local filesystem
    try:
        if hasattr(project_file.file, 'path') and os.path.isfile(project_file.file.path):
            filename = project_file.file_name or os.path.basename(project_file.file.name)
            response = FileResponse(open(project_file.file.path, 'rb'), as_attachment=True, filename=filename)
            return response
    except Exception:
        pass

    # Fallback to redirecting to file URL (e.g. Cloudinary or MEDIA_URL)
    from backend.storage import ensure_https_url
    return HttpResponseRedirect(ensure_https_url(project_file.file.url))
