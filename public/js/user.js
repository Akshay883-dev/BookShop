var dataTable;

$(document).ready(function () {
  loadDataTable();
});

function loadDataTable() {
  dataTable = $('#tblData').DataTable({
    "ajax": { "url": "/admin/users/getAll" },
    "columns": [
      { "data": "name", "width": "15%","className": "text-center" },
      { "data": "email", "width": "15%", "className": "text-center" },
      { "data": "phoneNumber", "width": "15%", "className": "text-center" },
      { "data": "companyId.name", "width": "15%", "className": "text-center" },
      { "data": "role", "width": "15%", "className": "text-center" },
      {
        "data": { id: "id", lockoutEnd: "lockoutEnd" },
        "className": "text-center",
        "render": function (data, type, row) {
          var today = new Date().getTime();
          var lockout = row.lockoutEnd ? new Date(row.lockoutEnd).getTime() : 0;

          if (lockout > today) {
            return `
              <div class="text-center">
                <a class="btn btn-danger" onclick=LockUnlock("${row._id}")>Unlock</a>
              </div>`;
          } else {
            return `
              <div class="text-center">
                <a class="btn btn-success" onclick=LockUnlock("${row._id}")>Lock</a>
              </div>`;
          }
        }
      }
    ]
  });
}

function LockUnlock(id) {
  $.ajax({
    url: "/admin/users/lockUnlock",
    type: "POST",
    data: JSON.stringify({ id }),
    contentType: "application/json",
    success: function (data) {
      if (data.success) {
        toastr.success(data.message);
        dataTable.ajax.reload();
      } else {
        toastr.error(data.message);
      }
    }
  });
}
