"""Added assigned_to_id to issues

Revision ID: 8a61db85884b
Revises: 328afc2c2a0f
Create Date: 2025-11-07 02:11:53.245294

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '8a61db85884b'
down_revision = '328afc2c2a0f'
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table('issues', schema=None) as batch_op:
        batch_op.add_column(sa.Column('assigned_to_id', sa.Integer(), nullable=True))
        batch_op.create_foreign_key(
            'fk_issues_assigned_to_id_users',  # 👈 Add explicit name here
            'users',
            ['assigned_to_id'],
            ['id']
        )


    # ### end Alembic commands ###


def downgrade():
    with op.batch_alter_table('issues', schema=None) as batch_op:
        batch_op.drop_constraint('fk_issues_assigned_to_id_users', type_='foreignkey')
        batch_op.drop_column('assigned_to_id')


    # ### end Alembic commands ###
