from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = "74014461d074"
down_revision = "07ff178f947a"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("flags", schema=None) as batch_op:
        # 1️⃣ Add the column (nullable for now)
        batch_op.add_column(sa.Column("reported_by_id", sa.Integer(), nullable=True))

        # 2️⃣ Explicitly create FK with a NAME
        batch_op.create_foreign_key(
            "fk_flags_reported_by_id_users",  # 👈 constraint name
            "users",                          # referred table
            ["reported_by_id"],               # local column
            ["id"],                           # remote column
        )

        # 3️⃣ (Optional) if you want NOT NULL, you must ensure all rows have a value first
        # batch_op.alter_column("reported_by_id", nullable=False)


def downgrade():
    with op.batch_alter_table("flags", schema=None) as batch_op:
        # reverse order: drop FK then column
        batch_op.drop_constraint("fk_flags_reported_by_id_users", type_="foreignkey")
        batch_op.drop_column("reported_by_id")
