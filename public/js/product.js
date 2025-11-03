// public/js/product.js

function validateImage(form) {
  try {
    const isNewProductStr = form.getAttribute('data-is-new');
    const isNewProduct = isNewProductStr === 'true';
    if (isNewProduct && document.getElementById("uploadId") && document.getElementById("uploadId").value === "") {
      Swal.fire("Error", "Please select product image !!!", "error");
      return false;
    }
    return true;
  } catch (e) {
    console.error('validateImage error', e);
    return true;
  }
}

$(function () {
  try {
    $('#tblDataProduct').DataTable({
    });
  } catch (e) {
    console.error('DataTable init error:', e);
  }

  $('#tblDataProduct').on('click', '.delete-btn', function (e) {
    e.preventDefault();
    const form = $(this).closest('form');
    Swal.fire({
      title: 'Are you sure?',
      text: "This product will be deleted!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        form.submit();
        toastr.success('Product deleted successfully');
      }
    });
  });
});
