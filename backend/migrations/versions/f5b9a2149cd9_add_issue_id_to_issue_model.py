"""Add issue_id to Issue model

Revision ID: f5b9a2149cd9
Revises: e612703c7345
Create Date: 2025-11-03 00:51:22.184571

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'f5b9a2149cd9'
down_revision = 'e612703c7345'
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table('issues', schema=None) as batch_op:
        batch_op.add_column(sa.Column('issue_id', sa.String(length=50), nullable=True))
        batch_op.create_unique_constraint('uq_issues_issue_id', ['issue_id'])  # ✅ added name


    # ### end Alembic commands ###


def downgrade():
    with op.batch_alter_table('issues', schema=None) as batch_op:
        batch_op.drop_constraint('uq_issues_issue_id', type_='unique')
        batch_op.drop_column('issue_id')


    # ### end Alembic commands ###
