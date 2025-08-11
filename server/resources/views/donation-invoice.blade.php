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
</style>
</head>

<body onload="window.print();window.close()">
  <table style="width: 100%;margin: 0 auto;">
  <tr>
    <td>
        <?php 
        //if($company['logo'] != ''){
            //$type = pathinfo('../../../../'.$company['logo'], PATHINFO_EXTENSION);
           /// $logo = file_get_contents('./'.$company['logo']);
          //  $logo = 'data:image/' . $type . ';base64,' . base64_encode($logo);
          ///  echo '<img src="'.$logo.'" style="max-width:100%;width:auto;">';
       // }?>
      <h1 style="margin-bottom: 0px;text-align: center;"><?php echo $company['company_name'] ?></h1>
      <p style="margin-bottom: 15px;margin-top: 0px;text-align: center;">(<?php echo $company['phone'] ?>)</p>
      <p style="margin: 0;"><strong>Receipt#: </strong><?php echo $donations['receipt_no']?></p>
      <?php if($donations['donor']['entity_type'] == 'company' ) { ?>
      <p style="margin: 0;"><strong>Organisation:</strong> <?php echo $donations['donor']['organization'] ?></p>
      <?php } ?>
      <p style="margin: 0;margin-bottom: 15px;"><strong>Donated By:</strong> <?php echo $donations['donor']['person']['first_name'].' '.$donations['donor']['person']['last_name']?></p>
      <?php if($donations['type'] == 2 ) { ?>
      <p style="margin: 0;"><strong>Amount:</strong> &pound;<?php echo $donations['amount'] ?></p>
      <?php } ?>
    </td>
  </tr>
  <?php if($donations['type'] == 1 ) { ?>
  <tr>
    <td>
      <table style="width: 100%;border-collapse: collapse;">
        <tr>
          <th style="text-align: center;border: 1px solid #000;padding: 8px 8px 8px;border-bottom: 0;">
          Donation Details
        </th>
        </tr>
      </table>
    </td>
  </tr>
  <tr>
    <td>
      <table style="width: 100%;border-collapse: collapse;margin-top: -4px;">
        <tr>
          <th style="width: 40px;text-align: center;padding: 5px;border: 1px solid #000;">
            Sr.#
          </th>
          <th style="text-align: left;padding: 5px;border: 1px solid #000;border-right: 0;">
            Item name
          </th>
          <th style="text-align: left;padding: 5px;border: 1px solid #000;border-left: 0;">
            
          </th>
          <th style="width: 40px;text-align: right;padding: 5px;border: 1px solid #000;text-align: center;">
            Qty
          </th>
        </tr>
        <?php 
        $cnt = 0;
        $tot = 0;
        $donationsArray = array();
        if(isset($donations)){
          foreach ($donations['items'] as $key => $item) {
              if(!in_array($item['id'], array_column($donationsArray, 'id'))){
                $donationsArray[] = $item;
              } else {
                $itemkey = array_search($item['id'], array_column($donationsArray, 'id'));
                $donationsArray[$itemkey]['pivot']['stock_quantity'] = $donationsArray[$itemkey]['pivot']['stock_quantity'] + $item['pivot']['stock_quantity'];
              }
          }
        }
        if(isset($donations) && !empty($donationsArray)){
          foreach ($donationsArray as $key => $item) {
          $cnt++;
          $tot += $item['pivot']['stock_quantity'];
         ?>
        <tr>
          <td style="width: 40px;text-align: center;padding: 5px;border: 1px solid #000;">
            <?php echo $cnt; ?>
          </td>
          <td style="text-align: left;padding: 5px;border: 1px solid #000;border-right: 0;">
            <?php echo $item['item_name']?>
          </td>
          <td style="text-align: left;padding: 5px;border: 1px solid #000;border-left: 0;">
            <?php //echo $item['unit']['title']?>
          </td>
          <td style="width: 40px;text-align: center;padding: 5px;border-right: 0;border: 1px solid #000;">
            <?php echo $item['pivot']['stock_quantity']?>
          </td>
        </tr>
        <?php } 
        }?>
        <tr>
          <th style="width: 40px;text-align: center;padding: 8px 5px;border: 1px solid #000;">   
          </th>
          <th style="text-align: left;padding: 8px 5px;border: 1px solid #000;border-right: 0;">
             Total
          </th>
          <th style="text-align: left;padding: 8px 5px;border: 1px solid #000;border-left: 0;">
            
          </th>
          <th style="width: 40px;text-align: center;padding: 8px 5px;border-right: 0;border: 1px solid #000;">
            <?php echo $tot; ?>
          </th>
        </tr>
      </table>
    </td>
  </tr>
<?php } ?>
  <tr>
    <td>
      <h2 style="text-align: center;margin-bottom: 15px;">Thank you for Donation</h2>
      <p style="margin-top: 0px;text-align: center;">Date: <?php echo date('d/m/Y')?> &nbsp; &nbsp; &nbsp; &nbsp; Time: <?php echo date('H:i A')?></p>
    </td>
  </tr>
</table>
</body>
</html>
