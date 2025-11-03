$(document).ready(function () {
  if ($("#tblOrders").length === 0) return; // GUARD - only run on orders page

  let dataTable;
  const loadDataTable = () => {
    const startDate = $("#startDate").val();
    const endDate = $("#endDate").val();
    const status = $("#statusFilter").val();

    dataTable = $("#tblOrders").DataTable({
      ajax: {
        url: "/orders/getAll",
        data: { startDate, endDate, status }
      },
      columns: [
        { data: "_id", width: "20%", className: "text-center" },
        { data: "userId.name", defaultContent: "N/A", width: "10%", className: "text-center" },
        { data: "userId.email", defaultContent: "N/A", width: "20%", className: "text-center" },
        {
          data: "orderDate",
          render: function (data) {
            if (!data) return "";
            const dateObj = new Date(data);
            return dateObj.toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "long",
              year: "numeric"
            });
          },
          width: "20%",
          className: "text-center"
        },
        { data: "orderStatus", width: "10%", className: "text-center" },
        {
          data: "orderTotal",
          render: (data) => `$${Number(data || 0).toFixed(2)}`,
          width: "10%",
          className: "text-center"
        },
        {
          data: "_id",
          render: (data) => `
            <div class="text-center">
              <a href="/orders/details/${data}" class="btn btn-info">
                <i class="fas fa-eye"></i>
              </a>
            </div>`,
          width: "10%",
          className: "text-center"
        }
      ]
    });
  };

  loadDataTable();

  $("#btnFilter").click(function () {
    if ($.fn.dataTable.isDataTable("#tblOrders")) {
      $("#tblOrders").DataTable().destroy();
    }
    loadDataTable();
  });
});
