<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
<meta name="description" content="">
<meta name="author" content="">
<title><?php echo $company['company_name'] ?></title>
<style type="text/css">
/*@font-face {
    font-family: Montserrat;
    src: url('{{ url('public/fonts/Montserrat/Montserrat-Medium.ttf') }}')
}*/

body{font-family: Montserrat;font-size:5vw}
 p, th, td{font-size:5vw}
 h1{font-size:8vw;}
 h2{font-size:6vw;}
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

@media print {
  .page-break { display: block; page-break-before: always; }
}
</style>
</head>
<body onload="window.print();window.close()">
<?php 
$cnt = 0;
$tot = 0;
$bag_quantity = 1;
if(isset($data)){
  if( isset($data['bag_qty']) && !empty($data['bag_qty']) ){ $bag_quantity = $data['bag_qty']; }  
  foreach ($data['parcel']['items'] as $key => $item) {
    $cnt++;
    $tot += $item['pivot']['quantity'];
  }
}
?>

@for ( $i=1; $i<=$bag_quantity; $i++ )
  <table style="width: 100%;margin: 0 auto;" class="{{ $i>1?'page-break':'' }}">
  <tr>
    <td>
      <h1 style="margin-bottom: 0px;text-align: center;"><?php echo $company['company_name'] ?></h1>
      <p style="margin-bottom: 15px;margin-top: 0px;text-align: center;">(<?php echo $company['phone'] ?>)</p>
      <p style="margin: 0;"><strong>Parcel#: </strong> <?php echo $data['receipt_no']?></p>
      <p style="margin: 0;"><strong>Name:</strong> <?php echo ($data['receiver']['receiver_type'] == 2 && $data['receiver']['organization'] !== '' ? $data['receiver']['organization'] : $data['receiver']['person']['first_name'].' '.$data['receiver']['person']['last_name']);?></p>
      <p style="margin: 0;"><strong>Phone:</strong> <?php echo $data['receiver']['person']['phone']?></p>
      <p style="margin: 0;"><strong>Address:</strong> <?php echo $data['receiver']['person']['line1'].', '.$data['receiver']['person']['line2'].', '.$data['receiver']['person']['city'].', '.$data['receiver']['person']['postcode'] ?></p>

      <?php if( $data['total_weight'] > 0  || $data['total_weight'] != '' ){?>
        <p style="margin: 0;"><strong>Total Weight:</strong> <?php echo $data['total_weight']; ?></p>
      <?php } if($cnt > 0 ){?>
        <p style="margin: 0;"><strong>Total Items:</strong> <?php echo $cnt; ?></p>
      <?php } ?>
      <p style="margin: 0;"><strong>Number of Bags:</strong> {{$i}} of {{$bag_quantity}}</p>

      @if($type !='delivery')         
       <p style="margin: 20px 0 0 0;font-size:6vw;text-align:center;"><strong>Collection</strong></p> 
      @endif

    </td>
  </tr>
  <tr>
    <td>
      <p style="text-align: center;margin-bottom: 15px;">You were served by <?php echo $data['parcel']['user']['person']['first_name']?> <?php echo $data['parcel']['user']['person']['last_name']?></p>
      <p style="margin-top: 0px;text-align: center;">Date: <?php echo date('d/m/Y')?> &nbsp; &nbsp; &nbsp; &nbsp; Time: <?php echo date('H:i A')?></p>
    </td>
  </tr>
</table>
@endfor
</body>
</html>
