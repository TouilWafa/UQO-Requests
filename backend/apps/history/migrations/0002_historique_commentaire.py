from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('history', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='historique',
            name='commentaire',
            field=models.TextField(blank=True, default=''),
        ),
        migrations.AddField(
            model_name='historique',
            name='event_type',
            field=models.CharField(
                choices=[
                    ('CREATION',    'Création'),
                    ('STATUT',      'Changement de statut'),
                    ('COMMENTAIRE', 'Commentaire ajouté'),
                ],
                default='STATUT',
                max_length=20,
            ),
        ),
    ]