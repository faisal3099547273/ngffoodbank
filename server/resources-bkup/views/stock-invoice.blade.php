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
        
      <h1 style="margin-bottom: 0px;text-align: center;"><?php echo $company['company_name'] ?></h1>
      <p style="margin-bottom: 15px;margin-top: 0px;text-align: center;">(<?php echo $company['phone'] ?>)</p>
      <p style="margin: 0;"><strong>Receipt#: </strong><?php echo $stock['receipt_no']?></p>
      <p style="margin: 0;"><strong>Purchase From: </strong><?php echo $stock['purchase_from']?></p>
      <p style="margin: 0;"><strong>Purchase Date: </strong><?php echo date("F d, Y", strtotime($stock['purchase_date'])) ?></p>
      <p style="margin: 0px;"><strong>Purchase Amount: &pound;</strong><?php echo $stock['purchase_amt']?></p>
    </td>
  </tr>
  <tr>
    <td>
      <table style="width: 100%;border-collapse: collapse;">
        <tr>
          <th style="text-align: center;border: 1px solid #000;padding: 8px 8px 8px;border-bottom: 0;">
          Stock Details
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
        $stocksArray = array();
        if(isset($stock)){
          foreach ($stock['items'] as $key => $item) {
              if(!in_array($item['id'], array_column($stocksArray, 'id'))){
                $stocksArray[] = $item;
              } else {
                $itemkey = array_search($item['id'], array_column($stocksArray, 'id'));
                $stocksArray[$itemkey]['pivot']['stock_quantity'] = $stocksArray[$itemkey]['pivot']['stock_quantity'] + $item['pivot']['stock_quantity'];
              }
          }
        }
        if(isset($stock) && !empty($stocksArray)){
          foreach ($stocksArray as $key => $item) {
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
  <tr>
    <td>
      <p style="margin-top: 0px;text-align: center;">Date: <?php echo date('d/m/Y')?> &nbsp; &nbsp; &nbsp; &nbsp; Time: <?php echo date('H:i A')?></p>
    </td>
  </tr>
</table>
</body>
</html>
