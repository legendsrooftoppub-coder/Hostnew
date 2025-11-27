document.addEventListener('DOMContentLoaded', function(){
  const itemsEl = document.getElementById('summary-items');
  const subtotalEl = document.getElementById('summary-subtotal');
  const deliveryEl = document.getElementById('summary-delivery');
  const totalEl = document.getElementById('summary-total');
  const form = document.getElementById('checkout-form');
  const toastContainer = document.getElementById('toast-container');

  let deliveryOption = 'delivery';

  function getCart(){ try { return JSON.parse(localStorage.getItem('legendsCart')||'[]'); } catch(_) { return []; } }
  function calcDelivery(){ return deliveryOption==='pickup'?0:35; }
  function currency(n){ return 'R'+n.toFixed(2); }
  function toast(msg,type){ const el=document.createElement('div'); el.className='toast '+(type||'info'); el.textContent=msg; toastContainer.appendChild(el); setTimeout(()=>{ if(el.parentNode) el.parentNode.removeChild(el); },3000); }
  function render(){ const cart=getCart(); itemsEl.innerHTML=''; let subtotal=0; cart.forEach(i=>{ const row=document.createElement('div'); row.className='summary-item'; row.innerHTML=`<span>${i.name} x ${i.quantity}</span><span>${currency(i.price*i.quantity)}</span>`; itemsEl.appendChild(row); subtotal+=i.price*i.quantity; }); const delivery=calcDelivery(); subtotalEl.textContent=currency(subtotal); deliveryEl.textContent=currency(delivery); totalEl.textContent=currency(subtotal+delivery); }

  document.getElementById('delivery-option').addEventListener('change', e=>{ deliveryOption=e.target.value; render(); });
  document.querySelectorAll('.payment-method').forEach(btn=>{ btn.addEventListener('click',()=>{ document.querySelectorAll('.payment-method').forEach(b=>b.classList.remove('selected')); btn.classList.add('selected'); }); });

  form.addEventListener('submit', async function(e){
    e.preventDefault();
    const first=document.getElementById('first-name').value.trim();
    const last=document.getElementById('last-name').value.trim();
    const phone=document.getElementById('phone').value.trim();
    const addr=document.getElementById('address').value.trim();
    const method=document.querySelector('.payment-method.selected')?.dataset.method||'';
    if(!first||!last){ toast('Please enter your full name','error'); return; }
    if(!phone){ toast('Please enter your phone number','error'); return; }
    if(deliveryOption==='delivery' && !addr){ toast('Please enter your address','error'); return; }
    if(!method){ toast('Please select a payment method','error'); return; }
    const cart=getCart();
    const orderNumber='LEG-2025-'+Math.floor(Math.random()*1000).toString().padStart(3,'0');
    const lines=cart.map(i=>`${i.name} x ${i.quantity} = ${currency(i.price*i.quantity)}`).join('\n');
    const d=calcDelivery();
    const subtotal=cart.reduce((s,i)=>s+i.price*i.quantity,0);
    const t=subtotal+d;
    const text=`Order ${orderNumber}\n${lines}\nDelivery: ${currency(d)}\nTotal: ${currency(t)}`;

    // Update WhatsApp share link
    document.getElementById('share-order').setAttribute('href','https://wa.me/?text='+encodeURIComponent(text));

    // Populate hidden fields for non-JS fallback
    document.getElementById('order-type-hidden').value = deliveryOption;
    document.getElementById('payment-method').value = method;
    document.getElementById('order-number').value = orderNumber;
    document.getElementById('order-summary').value = text;
    document.getElementById('order-subtotal').value = currency(subtotal);
    document.getElementById('order-delivery').value = currency(d);
    document.getElementById('order-total').value = currency(t);

    // Send to Formspree interactively
    try {
      const fd = new FormData();
      fd.append('subject','New Legends Rooftop Order');
      fd.append('firstName', first);
      fd.append('lastName', last);
      fd.append('phone', phone);
      fd.append('address', addr);
      fd.append('orderType', deliveryOption);
      fd.append('paymentMethod', method);
      fd.append('orderNumber', orderNumber);
      fd.append('orderSummary', text);
      fd.append('subtotal', currency(subtotal));
      fd.append('deliveryFee', currency(d));
      fd.append('total', currency(t));
      const resp = await fetch('https://formspree.io/f/mblvglba', { method:'POST', headers:{ 'Accept':'application/json' }, body: fd });
      if (resp.ok) {
        toast('Order submitted. We will contact you shortly.','success');
      } else {
        toast('Could not submit order. Please try again.','error');
      }
    } catch(err){
      toast('Network error submitting order.','error');
    }
  });

  render();
});
