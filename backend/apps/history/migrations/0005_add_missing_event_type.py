from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("history", "0004_alter_historique_options"),
    ]

    operations = [
        migrations.RunSQL(
            sql="""
                ALTER TABLE history_historique
                ADD COLUMN IF NOT EXISTS event_type varchar(20) NOT NULL DEFAULT 'STATUT';
            """,
            reverse_sql="""
                ALTER TABLE history_historique
                DROP COLUMN IF EXISTS event_type;
            """,
        ),
    ]