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
  <h1>Packing</h1>
  <table style="width: 100%;margin: 0 auto;">
    <thead>
      <tr>
        <th>Receiver Detail</th>
        <th>Referral Dates</th>
        <th>Schedule Date</th>
      </tr>
    </thead>
    <tbody>
      <?php 
        foreach($data as $key => $row) {
           $receiver_referrer = $row['receiver_referrer'];
        ?>
          <tr>
            <td><?php echo '<p>'.$row['receiver_referrer']['receiver']['person']['first_name'].' '.$row['receiver_referrer']['receiver']['person']['last_name'].'</p>';			
			echo '<p>Address line 1: '.$receiver_referrer['receiver']['person']['line1'].'</p>
				<p>Address line 2: '.$receiver_referrer['receiver']['person']['line2'].'</p>
				<p>City: '.$receiver_referrer['receiver']['person']['city'].'</p>
				<p>Postcode: '.$receiver_referrer['receiver']['person']['postcode'].'</p>';
			echo ($receiver_referrer['receiver']['adult_17_24'] != '' && $receiver_referrer['receiver']['adult_17_24'] > 0 ? '<p>Adults 17 - 24: '.$receiver_referrer['receiver']['adult_17_24'].'</p>' : '');
			echo ($receiver_referrer['receiver']['adult_25_64'] != '' && $receiver_referrer['receiver']['adult_25_64'] > 0 ? '<p>Adults 25 - 64: '.$receiver_referrer['receiver']['adult_25_64'].'</p>' : '');
			echo ($receiver_referrer['receiver']['adult_65'] != '' && $receiver_referrer['receiver']['adult_65'] > 0 ? '<p>Adults 65+: '.$receiver_referrer['receiver']['adult_65'].'</p>' : '');
			echo ($receiver_referrer['receiver']['child_0_4'] != '' && $receiver_referrer['receiver']['child_0_4'] > 0 ? '<p>Children 0 - 4: '.$receiver_referrer['receiver']['child_0_4'].'</p>' : '');
			echo ($receiver_referrer['receiver']['child_5_11'] != '' && $receiver_referrer['receiver']['child_5_11'] > 0 ? '<p>Children 5 - 11: '.$receiver_referrer['receiver']['child_5_11'].'</p>' : '');
			echo ($receiver_referrer['receiver']['child_12_16'] != '' && $receiver_referrer['receiver']['child_12_16'] > 0 ? '<p>Children 12 - 16: '.$receiver_referrer['receiver']['child_12_16'].'</p>' : '');?></td>
      <td><?php echo date('d/m/Y', strtotime($row['receiver_referrer']['service_start_time'])).' to '.date('d/m/Y', strtotime($row['receiver_referrer']['service_end_time'])); ?></td>
      <td><?php echo date('d/m/Y', strtotime($row['schedule_date'])) ?></td>
        </tr>
      <?php 
        }
      ?>
    </tbody>
  </table>

</body>
</html>