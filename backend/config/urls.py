from django.urls import include, path

from api import admin_panel

urlpatterns = [
    path("api/", include("api.urls")),
    path("admin-panel/", admin_panel.admin_panel_home, name="admin-panel-home"),
    path("admin-panel/claim/", admin_panel.admin_panel_claim, name="admin-panel-claim"),
    path("admin-panel/login/", admin_panel.admin_panel_login, name="admin-panel-login"),
    path("admin-panel/logout/", admin_panel.admin_panel_logout, name="admin-panel-logout"),
    path(
        "admin-panel/jobs/create/",
        admin_panel.admin_panel_create_job,
        name="admin-panel-create-job",
    ),
    path(
        "admin-panel/jobs/<str:item_id>/notify/",
        admin_panel.admin_panel_notify_job,
        name="admin-panel-notify-job",
    ),
    path(
        "admin-panel/jobs/<str:item_id>/delete/",
        admin_panel.admin_panel_delete_job,
        name="admin-panel-delete-job",
    ),
    path(
        "admin-panel/items/<str:collection_name>/create/",
        admin_panel.admin_panel_create_item,
        name="admin-panel-create-item",
    ),
    path(
        "admin-panel/items/<str:collection_name>/<str:item_id>/delete/",
        admin_panel.admin_panel_delete_item,
        name="admin-panel-delete-item",
    ),
    path(
        "admin-panel/edit/<str:collection_name>/<str:item_id>/",
        admin_panel.admin_panel_edit_item,
        name="admin-panel-edit-item",
    ),
    path(
        "admin-panel/users/export/",
        admin_panel.admin_panel_export_users_csv,
        name="admin-panel-export-users-csv",
    ),
]
