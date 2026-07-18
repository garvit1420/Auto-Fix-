from django.db import migrations

SERVICES = [
    dict(name="Flat Tire Repair", slug="flat-tire-repair", category="Tires", base_price=25, icon="tire"),
    dict(name="Tire Replacement", slug="tire-replacement", category="Tires", base_price=60, icon="tire"),
    dict(
        name="Battery Jump Start",
        slug="battery-jump-start",
        category="Battery",
        base_price=30,
        icon="battery",
    ),
    dict(name="Fuel Delivery", slug="fuel-delivery", category="Fuel", base_price=20, icon="fuel"),
    dict(name="Engine Repair", slug="engine-repair", category="Mechanical", base_price=90, icon="engine"),
    dict(name="Vehicle Towing", slug="vehicle-towing", category="Towing", base_price=75, icon="tow"),
    dict(
        name="Lockout Assistance",
        slug="lockout-assistance",
        category="Access",
        base_price=35,
        icon="lock",
    ),
    dict(name="Oil Change", slug="oil-change", category="Maintenance", base_price=45, icon="oil"),
    dict(
        name="Minor Mechanical Repairs",
        slug="minor-mechanical-repairs",
        category="Mechanical",
        base_price=50,
        icon="wrench",
    ),
    dict(
        name="Emergency Assistance",
        slug="emergency-assistance",
        category="Emergency",
        base_price=40,
        icon="sos",
    ),
]


def seed_services(apps, schema_editor):
    Service = apps.get_model("services", "Service")
    for entry in SERVICES:
        Service.objects.update_or_create(slug=entry["slug"], defaults=entry)


def unseed_services(apps, schema_editor):
    Service = apps.get_model("services", "Service")
    Service.objects.filter(slug__in=[entry["slug"] for entry in SERVICES]).delete()


class Migration(migrations.Migration):
    dependencies = [
        ("services", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(seed_services, unseed_services),
    ]
