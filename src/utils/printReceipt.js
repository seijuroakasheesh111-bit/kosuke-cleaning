export function printReceipt(order) {
  const logoUrl = `${window.location.origin}/Kosuke-Logo.png`;

  const html = `
  <html>
    <head>
      <title>Receipt</title>

      <style>
        @page {
          margin: 0;
        }

        body{
          font-family: system-ui, sans-serif;
          margin:0;
          padding:0;
          background:white;
        }

        .receipt{
          width:320px;
          margin:0 auto;
          padding:14px;
          font-size:12px;
          line-height:1.4;
          color:black;
        }

        .header{
          text-align:center;
          margin-bottom:8px;
        }

        .logo{
          width:70px;
          margin-bottom:6px;
        }

        .header h2{
          font-size:15px;
          margin:0;
          font-weight:800;
        }

        .header p{
          margin:2px 0 0;
          font-size:11px;
          letter-spacing:.3px;
        }

        .divider{
          border-top:1px dashed #000;
          margin:10px 0;
        }

        .row{
          display:flex;
          justify-content:space-between;
          gap:10px;
        }

        .row span:last-child{
          text-align:right;
        }

        .total{
          font-weight:700;
          font-size:13px;
        }

        .footer{
          text-align:center;
          margin-top:12px;
          font-size:11px;
        }
      </style>
    </head>

    <body>
      <div class="receipt">

        <div class="header">
          <img src="${logoUrl}" class="logo" />
          <h2>Kosuke Cleaning Services</h2>
          <p>Official Service Receipt</p>
        </div>

        <div class="divider"></div>

        <div class="row">
          <span>Order ID</span>
          <span>#${order.id}</span>
        </div>

        <div class="row">
          <span>Date</span>
          <span>${new Date(order.date || Date.now()).toLocaleDateString()}</span>
        </div>

        <div class="divider"></div>

        <div class="row">
          <span>Service</span>
          <span>${order.services?.name ?? "-"}</span>
        </div>

        <div class="row">
          <span>Price</span>
          <span>₱${order.services?.price ?? "0"}</span>
        </div>

        <div class="divider"></div>

        <div class="row total">
          <span>Total</span>
          <span>₱${order.services?.price ?? "0"}</span>
        </div>

        <div class="divider"></div>

        <p class="footer">
          Thank you for choosing<br/>
          Kosuke Cleaning Services
        </p>

      </div>

      <script>
        window.onload = () => {
          window.print();
          setTimeout(() => window.close(), 300);
        }
      </script>

    </body>
  </html>
  `;

  const w = window.open("", "_blank", "width=400,height=700");

  w.document.open();
  w.document.write(html);
  w.document.close();
}
