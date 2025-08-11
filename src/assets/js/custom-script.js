var schedule_type = 0;
$(document).ready(function(){
	//$("#loader").fadeOut("slow");
	//table_responsive();
	// Show Hide Password
	$(document).on('click', '.show-password, .hide-password', function(){
		var obj = $(this).parent().parent().find('input');
		if( obj.attr('type') == 'password' ){
			obj.attr('type', "text");
			$(this).removeClass('show-password').addClass('hide-password');
		}else{
			obj.attr('type', "password");
			$(this).removeClass('hide-password').addClass('show-password');
		}
	});	
	
});
	function getMonthName(num){
		var d = new Date();
		var month = new Array();
		month[0] = "Jan";
		month[1] = "Feb";
		month[2] = "Mar";
		month[3] = "Apr";
		month[4] = "May";
		month[5] = "Jun";
		month[6] = "Jul";
		month[7] = "Aug";
		month[8] = "Sep";
		month[9] = "Oct";
		month[10] = "Nov";
		month[11] = "Dec";
		return month[num];
	}
	function getDayName(num){
		var weekday = new Array(7);
		weekday[0] = "Sun";
		weekday[1] = "Mon";
		weekday[2] = "Tue";
		weekday[3] = "Wed";
		weekday[4] = "Thu";
		weekday[5] = "Fri";
		weekday[6] = "Sat";
		return weekday[num];
	}
	function calculate_weight(weight, unit, qty){
		weight = weight * qty;
		if(unit == 1){
			return parseFloat(weight);
		}else if(unit == 4){
			return parseFloat(weight/1000);
		}
		return 0;
	}
	function getMonday(d) {
	  d = new Date(d);
	  var day = d.getDay(),
		  diff = d.getDate() - day + (day == 0 ? -6:1); // adjust when day is sunday
	  var mondayDate = new Date(d.setDate(diff));
	  return mondayDate.getDate()+'/'+(mondayDate.getMonth() + 1);
	}
	function date_carousel(num, type, defaultdate, scheduleType = ''){
		if(scheduleType !== ''){
			schedule_type = scheduleType;
		}
		console.log(schedule_type);
		if( defaultdate != '' ){ 
			var dated = new Date(defaultdate);
		}else{ 
			var dated = new Date(); 
		}
		var current_date = new Date( dated ); 
		var date_carousel_data = '';
		var new_date = new Date( current_date );
		if( num > 1 ) var past_date = dated;
		for (i = 0; i < num; i++) {
			if(type == 'past'){
				if(schedule_type == 1){	
					new_date.setDate(current_date.getDate() - 7);
				}else{
					new_date.setDate(current_date.getDate() - 1);
				}
				var past_date = new_date;
			}else {
				if( num > 1 && i == 0 ){}
				else{
					if(schedule_type == 1){	
						new_date.setDate(current_date.getDate() + 7);
					}else{
						new_date.setDate(current_date.getDate() + 1);
					}					
				}
				var future_date = new_date;
			}
			current_date = new_date;
			
			if(schedule_type == 1){	
				var fullDate = 'W/C '+getMonday(new_date);
				var ymdDate = formatDate(new_date);
			}else{
				var fullDate = getDayName(new_date.getDay()) + " " + new_date.getDate() + " " + getMonthName(new_date.getMonth());
				var ymdDate = formatDate(new_date);
			}
			var html = '<div class="item"><input type="radio" name="date" value="'+ymdDate+'">'+fullDate+'</div>';
			if($(".date-carousel.owl-loaded").length > 0){
				if(type == 'past'){
					$('.date-carousel').trigger('add.owl.carousel', [html, 0]);
				}else{
					$('.date-carousel').trigger('add.owl.carousel', [html]);
				}
			}else {
				date_carousel_data += html;		
			}
		}
		
		
		if($(".date-carousel.owl-loaded").length == 0){
			$('.date-carousel').html(date_carousel_data);
			$('.date-carousel').owlCarousel({
				loop:true,
				margin:1,
				nav: true,
            	navText:["<span aria-label='Previous' data-last-date='"+past_date+"'>‹</span>","<span aria-label='Next' data-last-date='"+future_date+"'>›</span>"],
				responsiveClass:true,
				responsive:{
					0:{
						items:3,
						nav:true,
					},
					600:{
						items:5,
						nav:true
					},
					1000:{
						items:7,
						nav:true,
						loop:false,
					}
				}
			});
		} else {
			if(type == 'past'){
				$('.date-carousel .owl-prev').find('span').attr('data-last-date', past_date);
			}else{
				$('.date-carousel .owl-next').find('span').attr('data-last-date', future_date);
			}
			$('.date-carousel').trigger('refresh.owl.carousel');		
		}
		
		if( num > 1 ){ 
			//$('.owl-item.active:first-child').find('.item').addClass('selected');
			var selected_date = formatDate(dated, 'ymd');
			var obj = $('.date-carousel').find('input[value='+selected_date+']');
			obj.prop('checked', true);
			obj.parent().addClass('selected');
		}
	}
	
$(document).on('click', '.date-carousel .owl-next', function(){
	date_carousel(1, 'future', $(this).find('span').attr('data-last-date'));
});
$(document).on('click', '.btn-number', function(e){
	fieldName = $(this).attr('data-field');
	type      = $(this).attr('data-type');
	var input = $("input."+fieldName);
	var min = typeof(input.attr('min')) != 'undefined' && input.attr('min') !== '' ? input.attr('min') : 0;
	var max = typeof(input.attr('max')) != 'undefined' && input.attr('max') !== '' ? input.attr('max') : 100;
	var currentVal = parseInt(input.val());
	var value = 1;
	if (!isNaN(currentVal)) {
		value = currentVal;
		if(type == 'minus') {
			if(currentVal > min) {
				value = currentVal - 1;
			}
		}else if(type == 'plus') {
			if(currentVal < max) {
				value = currentVal + 1;
			}
		}
	}
	// console.log(currentVal);
	var input = document.querySelector("input."+fieldName);
	input.value = value;
	input.dispatchEvent(new Event("input")); 
	input.dispatchEvent(new Event("change")); 
});
$(document).on('change', '.schedule-section .date-carousel .item input', function(){
	var ymdDate = formatDate( new Date());
	$(".schedule-section .date-carousel .item").removeClass('selected');
	if($(this).val() == ymdDate){
		$('.btn-today button').addClass('active');
	}else{
		$('.btn-today button').removeClass('active');
	}
	$("#selected_date").val($(this).val()).trigger('click');
	$(this).parent('.item').addClass('selected');
});
$(document).on('click', '.btn-today button', function(){
	var ymdDate = formatDate( new Date());
	$("#DateCarousel").html('<div class="owl-carousel date-carousel"> </div>');
	date_carousel(9, 'future', '');
	$("input[value="+ymdDate+"]").prop('checked', true).trigger('change');
	$(this).addClass('active');
});

$(document).on('click', '.date-carousel .owl-prev', function(){
	date_carousel(1, 'past', $(this).find('span').attr('data-last-date'));
});
$(document).on('change', '.check-all', function(){
	if($(this).prop( "checked" )){
		$(this).closest('.card').find('input').prop('checked', true);
	}else {
		$(this).closest('.card').find('input').prop('checked', false);
	}
});
$(document).on('click', '#AddCategoryModal .close', function(){
	$("#AddItemModal").modal('show');
});

$(document).on('click', '#navbarResponsive .nav-item a', function(){
	if ($(window).width() < 769 && $(".navbar-collapse.show").length > 0) {
		$(".navbar-toggler").trigger('click');
	}
});

$(document).on('keydown', '#searchTerm', function(e){
    if(e.keyCode === 13){
       $(this).closest('.input-group').find(".input-group-text").trigger('click');
     }  
});
$(document).on('change', '#searchTerm', function(e){
    if($(this).val() == ''){
       $(this).closest('.input-group').find(".input-group-text").trigger('click');
     }  
});

// Table responsivness
$(document).on('click', '.table-responsive .toggle-info', function(){
	if($(this).hasClass('collapsed')){
		$(this).closest('tr').next('tr').find('.child').css('display', 'table-cell');
		$(this).removeClass('collapsed');
	} else {
		$(this).closest('tr').next('tr').find('.child').css('display', 'none');
		$(this).addClass('collapsed');
	}
});

function formatDate(date, format = 'ymd'){
  	if(date != '' && date !== null){
	  var dt = new Date(date);
	  var month = ("0" + (dt.getMonth() + 1)).slice(-2);
	  var day = ("0" + (dt.getDate())).slice(-2);
	  if(format == 'ymd'){
	  	return dt.getFullYear() + "-" + month + "-" + day;
	  } else if (format == 'dmy'){
	  	return  day+"-"+month +"-"+dt.getFullYear();
	  }
	} else {
		return '';	
	}
}

function table_responsive(id = ''){
	var element_id = '.table-responsive';
	if(id !== ''){
		element_id = '#'+id+' .table-responsive';	
	}
	setTimeout(function(){
		$(element_id+" table tbody tr td.child").remove();
		$(element_id+" table button.toggle-info").remove();
		$(element_id+" table tbody tr").each(function(index, element) {
		   if($(this).find('td').length == 0){
			   $(this).remove();
		   }
		});
		if($(element_id+" table thead tr th.sm-show").length < 2){
			$(element_id+" table thead tr th:first-child").addClass('sm-show');
			$(element_id+" table thead tr th:last-child").addClass('sm-show');
		}
		if($(element_id+" table tbody tr td.sm-show").length < 2){
			$(element_id+" table tbody tr td:first-child").addClass('sm-show');
			$(element_id+" table tbody tr td:last-child").addClass('sm-show');
		}
		if($(element_id+" table tbody tr td:not(.sm-show)").length > 0 && $(element_id+" table tbody tr td.sm-show").length > 1){
			if($(element_id+" table tbody tr td:first-child").hasClass('sm-show')){
				$(element_id+" table tbody tr td:first-child").prepend('<button class="toggle-info collapsed" type="button"></button>');
			} else if($(element_id+" table tbody tr td:nth-child(2)").hasClass('sm-show')){
				$(element_id+" table tbody tr td:nth-child(2)").prepend('<button class="toggle-info collapsed" type="button"></button>');
			} else if($(element_id+" table tbody tr td:nth-child(3)").hasClass('sm-show')){
				$(element_id+" table tbody tr td:nth-child(3)").prepend('<button class="toggle-info collapsed" type="button"></button>');
			}
			var headings = [];
			var colcnt = 0;
			$(element_id+" table th").each(function(index, element) {
			   if(!$(this).hasClass('sm-show')){
				   headings.push($(this).html());
			   } else {
				 colcnt++;  
			   }
			});
			$(element_id+" table tbody tr").each(function(index1, element1) {
				var values = [];
				$(this).find('td').each(function(index2, element2) {
				   if(!$(this).hasClass('sm-show')){
					   values.push($(this).html());
				   }
				});
			   if(!$(this).hasClass('sm-show')){
				   var trhtml = '<tr><td colspan="'+colcnt+'" class="child">';
				   jQuery.each(headings, function(index3, element3) {
						trhtml += '<p>'+element3+': '+values[index3]+'</p>';
					});
					trhtml += '</td></tr>';
			   }
			   $(trhtml).insertAfter(element1);
			});
		}
	}, 500);
}



function _notificaiton(status, message, position){
	position = position || "top-center";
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
/* $(document).on('keypress',function(e) {
    if(e.which == 13) {
		auto_form_submit();
    }
}); */

let barcode = '';
window.addEventListener("keypress", function(e) {
	//if (e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") {
	if (e.target.tagName == "BODY") {
		const charList = '0123456789';
		if ( charList.indexOf(e.key) === -1 && e.keyCode !== 13 ) return;
		if( e.keyCode !== 13 ) barcode += e.key;
		if( e.keyCode == 13 ) {
			var input = document.querySelector(".barcode-input");
			input.value = "";
			input.value = barcode;
			input.dispatchEvent(new Event("input")); 
			input.dispatchEvent(new Event("change")); 
			$(".barcode-input").trigger("blur");
			auto_form_submit();
		}
		e.preventDefault();
  	}
});


function auto_form_submit(){
	barcode = '';
	$(document).find('.enter-btn').each(function(index, element) {
	   if( $("#quantity").length ) { 
	   		$("#quantity").blur();
	   }else{
		   $("body").click();
	   }
	   if($(element).is(":visible")){
		   $(element).trigger('click');
	   }
	});
	//setTimeout(function(){ $(".barcode-input").trigger("change"); alert( $(".barcode-input").val() ) }, 500);
}

function load_schedule_dates(data){
	var scheduleDates = [];
	for (var d = new Date(data.schedule_start_date); d <= new Date(data.service_end_time); d.setDate(d.getDate() + parseInt(data.delivery_gap))) {
		scheduleDates.push(formatDate(new Date(d), 'dmy'));
	}
	return scheduleDates;
}
function remove_receiver_fields(removed_fields = ''){
	if(removed_fields != ''){
		var removed_fieldsArray = removed_fields.split(',');
		removed_fieldsArray.forEach(function(item) {
			item = $.trim(item);
			console.log(item+"-field-sec");
			$("."+item+"-field-sec").remove();
		});
	}
}