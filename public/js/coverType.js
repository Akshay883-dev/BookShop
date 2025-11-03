

$(document).ready(function() {
  $('#tblDataCoverType').DataTable();

  // SweetAlert + Toastr delete confirmation
  $('.delete-btn').on('click', function(e) {
    e.preventDefault();
    const form = $(this).closest('form');
    Swal.fire({
      title: 'Are you sure?',
      text: "This data will be deleted!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        form.submit();
        toastr.success('Cover Type deleted successfully');
      }
    });
  });
});
