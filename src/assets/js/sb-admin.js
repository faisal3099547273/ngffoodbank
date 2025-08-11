(function($) {
  "use strict"; // Start of use strict

  // Toggle the side navigation
  $("#sidebarToggle").on('click', function(e) {
    e.preventDefault();
    $("body").toggleClass("sidebar-toggled");
    $(".sidebar").toggleClass("toggled");
  });

  // Prevent the content wrapper from scrolling when the fixed side navigation hovered over
  $('body.fixed-nav .sidebar').on('mousewheel DOMMouseScroll wheel', function(e) {
    if ($(window).width() > 768) {
      var e0 = e.originalEvent,
        delta = e0.wheelDelta || -e0.detail;
      this.scrollTop += (delta < 0 ? 1 : -1) * 30;
      e.preventDefault();
    }
  });

  // Scroll to top button appear
  $(document).on('scroll', function() {
    var scrollDistance = $(this).scrollTop();
    if (scrollDistance > 100) {
      $('.scroll-to-top').fadeIn();
    } else {
      $('.scroll-to-top').fadeOut();
    }
  });

  // Smooth scrolling using jQuery easing
  $(document).on('click', 'a.scroll-to-top', function(event) {
    var $anchor = $(this);
    $('html, body').stop().animate({
      scrollTop: ($($anchor.attr('href')).offset().top)
    }, 1000, 'easeInOutExpo');
    event.preventDefault();
  });

})(jQuery); // End of use strict

function _notificaiton(status, message, position){
	position = position || "strawberry";
	if (message.constructor === Object) {
		var _message = message;
		var message = [];
		for (let key in _message){
		   if(_message.hasOwnProperty(key)){
			 message.push( _message[key] );
		   }
		}
	}	

	if( status == "success" ){
		$.toast({
			heading: 'Success',
			text: message,
			showHideTransition: 'slide',
			position: position,
			stack : 1,  
			hideAfter : 8000,
			icon: 'success'
		})
	}else if( status == "error" ){
		$.toast({
			heading: 'Error',
			text: message,
			showHideTransition: 'fade',
			position: position,
			stack : 1,
			hideAfter : 8000,
			icon: 'error'
		})
	}
}
