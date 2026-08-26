using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace WebAPI6.Migrations
{
    /// <inheritdoc />
    public partial class RemoveBaseInvoiceColumns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BaseInvoiceNumber",
                table: "Invoice");

            migrationBuilder.DropColumn(
                name: "BaseInvoiceNumberId",
                table: "Invoice");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "BaseInvoiceNumber",
                table: "Invoice",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "BaseInvoiceNumberId",
                table: "Invoice",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }
    }
}
