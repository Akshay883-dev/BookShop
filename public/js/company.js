

$(function () {
  try {
    $('#tblDataCompany').DataTable({
    });
  } catch (e) {
    console.error('DataTable init error:', e);
  }
  $('#tblDataCompany').on('click', '.delete-btn', function(e) {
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
        toastr.success('Company deleted successfully');
      }
    });
  });
});
