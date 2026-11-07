from django.urls import path
from . import views

urlpatterns = [
    # Legacy quote requests
    path('create/', views.create_project_request, name='create_project_request'),
    path('', views.get_project_requests, name='get_project_requests'),
    path('<int:pk>/status/', views.update_project_request_status, name='update_project_request_status'),
    path('<int:pk>/delete/', views.delete_project_request, name='delete_project_request'),

    # Showcase Projects & File Repository
    path('showcase/', views.showcase_projects_list_create, name='showcase_projects_list_create'),
    path('showcase/<int:pk>/', views.showcase_project_detail, name='showcase_project_detail'),
    path('showcase/<int:pk>/files/', views.upload_project_files, name='upload_project_files'),
    path('files/<int:pk>/', views.delete_project_file, name='delete_project_file'),
    path('files/<int:pk>/download/', views.download_project_file, name='download_project_file'),
]
