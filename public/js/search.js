$(document).ready(function () {
  $('#searchBox').on('keyup', function () {
    let search = $(this).val();
    let filter = $('#filterSelect').val();

    if (!filter) {
      Swal.fire("Warning", "Please select a filter !!!", "warning");
      return;
    }

    if (search.length > 0 && filter.length > 0) {
      $.ajax({
        url: '/search',
        type: 'GET',
        data: { search: search, filter: filter },
        success: function (result) {
          $('#searchResults').html(result);
        }
      });
    } else {
      $('#searchResults').empty();
    }
  });

  $('#filterSelect').on('change', function () {
    const filter = $(this).val();
    const placeholder = filter ? `Search by ${filter}` : 'Search for Books';
    $('#searchBox').attr('placeholder', placeholder);
  });
});
