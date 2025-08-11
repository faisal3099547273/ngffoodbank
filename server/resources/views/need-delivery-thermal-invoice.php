<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
<meta name="description" content="">
<meta name="author" content="">
<title>Foodbank</title>
<style type="text/css">
/*@font-face {
    font-family: Montserrat;
    src: url('{{ url('public/fonts/Montserrat/Montserrat-Medium.ttf') }}')
}*/

body{font-family: Montserrat;font-size:16px}
 h1{font-size:24px;text-align:center;margin-bottom:15px;}
 @media print {
    #content,#page {
        width: 100%; 
        margin: 0; 
        float: none;
    }
    @page { margin: 0cm }
    #header-widgets, nav, aside.mashsb-container, 
    .sidebar, .mashshare-top, .mashshare-bottom, 
    .content-ads, .make-comment, .author-bio, 
    .heading, .related-posts, #decomments-form-add-comment, 
    #breadcrumbs, #footer, .post-byline, .meta-single, 
    .site-title img, .post-tags, .readability{
        display: none;
    }
}
.item p{
	 margin-bottom:0px;
	 margin-top:0px;
}
.item{
    padding:10px;
    padding-bottom:15px;
    border-bottom:1px solid #333;
}
@media print {
  .page-break { display: block; page-break-before: always; }
}
</style>
</head>
<body onload="window.print();window.close()">
<h1>Needs to be Delivered</h1>
<?php 
    foreach($data as $key => $row) {
      $status = 'Pending';
	  if($status == 1){
		 $status = 'Received';
	  }
	  if($status == 2){
		 $status = 'No answer';
	  }
	  if($status == 3){
		 $status = 'Cancel';
	  }
	  $parcel_receiver = $row['parcel_receiver'];
	  
	  ?>
      <div class="item">
        <p>Name: <?php echo $parcel_receiver['receiver']['person']['first_name'].' '.$parcel_receiver['receiver']['person']['last_name'] ?></p>
		<p>Address line 1: <?php echo $parcel_receiver['receiver']['person']['line1'];?></p>
		<p>Address line 2: <?php echo $parcel_receiver['receiver']['person']['line2'];?></p>
		<p>City: <?php echo $parcel_receiver['receiver']['person']['city'];?></p>
		<p>Postcode: <?php echo $parcel_receiver['receiver']['person']['postcode'];?></p>
        <p>Collection Type: <?php echo ($parcel_receiver['type'] == 'delivery')?'Delivery':'Collection' ?></p>
		<?php echo ($parcel_receiver['receiver']['adult_17_24'] != '' && $parcel_receiver['receiver']['adult_17_24'] > 0 ? '<p>Adults 17 - 24: '.$parcel_receiver['receiver']['adult_17_24'].'</p>' : '');
		echo ($parcel_receiver['receiver']['adult_25_64'] != '' && $parcel_receiver['receiver']['adult_25_64'] > 0 ? '<p>Adults 25 - 64: '.$parcel_receiver['receiver']['adult_25_64'].'</p>' : '');
		echo ($parcel_receiver['receiver']['adult_65'] != '' && $parcel_receiver['receiver']['adult_65'] > 0 ? '<p>Adults 65+: '.$parcel_receiver['receiver']['adult_65'].'</p>' : '');
		echo ($parcel_receiver['receiver']['child_0_4'] != '' && $parcel_receiver['receiver']['child_0_4'] > 0 ? '<p>Children 0 - 4: '.$parcel_receiver['receiver']['child_0_4'].'</p>' : '');
		echo ($parcel_receiver['receiver']['child_5_11'] != '' && $parcel_receiver['receiver']['child_5_11'] > 0 ? '<p>Children 5 - 11: '.$parcel_receiver['receiver']['child_5_11'].'</p>' : '');
		echo ($parcel_receiver['receiver']['child_12_16'] != '' && $parcel_receiver['receiver']['child_12_16'] > 0 ? '<p>Children 12 - 16: '.$parcel_receiver['receiver']['child_12_16'].'</p>' : '');?>
        <p>Box Quantity: <?php echo $parcel_receiver['bag_qty'] ?></p>
        <p>Schedule Date: <?php echo date('d/m/Y', strtotime($parcel_receiver['created_at'])) ?></p>
        <p>Status: <?php echo $status; ?></p>
      </div>

<?php } ?>

</body>
</html>