/* Standalone review copy. No requests are sent to the client's production backend. */
(() => {
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('rt-'+key))??fallback}catch{return fallback}};
const write=(key,value)=>{try{localStorage.setItem('rt-'+key,JSON.stringify(value))}catch{toast('Не удалось сохранить данные в браузере.')}};
const toastEl=document.createElement('div');toastEl.className='local-toast';toastEl.role='status';toastEl.hidden=true;document.body.append(toastEl);let toastTimer;
function toast(text){toastEl.textContent=text;toastEl.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.hidden=true,3500)}
const dialog=document.createElement('dialog');dialog.className='local-dialog';document.body.append(dialog);
function openDialog(title,content){dialog.innerHTML='<button type="button" class="local-close" aria-label="Закрыть">×</button><h2></h2>'; $('h2',dialog).textContent=title;dialog.append(content);$('.local-close',dialog).onclick=()=>dialog.close();if(!dialog.open)dialog.showModal()}
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
const tabs=$('.detail-descr');const ids={DESCRIPTION:'description',CHARACTERISTICS:'characteristics',EQUIPMENT:'equipment',INSTRUCTIONS:'instructions',REVIEWS:'reviews'};
let headerOffset=0;function measureHeader(){const h=$('.header');headerOffset=getComputedStyle(h).position==='fixed'?h.getBoundingClientRect().height:0;document.documentElement.style.setProperty('--sticky-top',headerOffset+'px')}measureHeader();window.addEventListener('resize',measureHeader);
$$('.tab-links a',tabs).forEach(a=>{a.href='#'+ids[a.dataset.jsTabLink];delete a.dataset.jsTabLink;a.classList.remove('opened')});
$$(':scope>.tab',tabs).forEach(section=>{const key=section.dataset.jsTab;section.id=ids[key];section.classList.add('active');delete section.dataset.jsTab;const title=$('.tab-title',section)?.textContent.trim();if(!$('h2',section)){const h=document.createElement('h2');h.textContent=title;section.prepend(h)}});
function anchorHeadings(){ $$('h1,h2,h3,h4').filter(h=>!h.closest('dialog')&&!h.matches('#description h2,#description h3')).forEach((h,i)=>{if($('.heading-anchor',h))return;h.id ||= h.parentElement.matches('.detail-descr>.tab')?h.parentElement.id+'-title':'heading-'+i;const a=document.createElement('a');a.className='heading-anchor';a.href='#'+(h.parentElement.matches('.detail-descr>.tab')?h.parentElement.id:h.id);while(h.firstChild)a.append(h.firstChild);h.append(a)});}
anchorHeadings();
const links=$$('.tab-links a',tabs),sections=$$(':scope>.tab',tabs);
function activeAnchor(){let current=sections[0];for(const s of sections){if(s.getBoundingClientRect().top<=headerOffset+130)current=s}links.forEach(a=>{const active=a.hash==='#'+current.id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
window.addEventListener('scroll',activeAnchor,{passive:true});activeAnchor();
// Keep navigation inside this single page. Downloads are allowed, other pages are not copied.
$$('a').forEach(a=>{const href=a.getAttribute('href')||'';if(/^https?:/.test(href)&&!href.match(/\.pdf(?:\?|$)/i)){a.dataset.originalHref=href;a.removeAttribute('target');a.href='#';a.classList.add('local-disabled-link');a.addEventListener('click',e=>{e.preventDefault();toast('В копии доступна только эта страница товара.')})}});
$$('form').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();toast('Это демонстрационная копия. Данные не отправляются.')}));
// Photos: preserve source images and thumbnails, without the original Swiper runtime.
const images=$$('.gallery-top img').filter(e=>!e.classList.contains('swiper-slide-duplicate')).map(e=>({src:e.getAttribute('src'),alt:e.alt}));
let photo=0;const gallery=$('.detail-img');const hero=document.createElement('img');hero.className='local-gallery-img';hero.tabIndex=0;hero.setAttribute('role','button');hero.setAttribute('aria-label','Увеличить фотографию товара');gallery.replaceChildren(hero);
const thumbs=$$('.gallery-thumbs .swiper-slide');
function showPhoto(i){photo=(i+images.length)%images.length;hero.src=images[photo].src;hero.alt=images[photo].alt;thumbs.forEach((t,n)=>{t.classList.toggle('swiper-slide-thumb-active',n===photo);t.style.outline=n===photo?'2px solid #ffba08':''});}
thumbs.forEach((t,i)=>{t.tabIndex=0;t.setAttribute('role','button');t.setAttribute('aria-label','Фото '+(i+1));t.onclick=()=>showPhoto(i);t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showPhoto(i)}}});
function zoom(){const wrap=document.createElement('div');wrap.innerHTML='<img class="zoom-image" alt=""><div class="zoom-controls"><button class="review-arrow" aria-label="Предыдущее фото">←</button><button class="review-arrow" aria-label="Следующее фото">→</button></div>';function update(){const img=$('img',wrap);img.src=images[photo].src;img.alt=images[photo].alt}$$('button',wrap).forEach((b,i)=>b.onclick=()=>{showPhoto(photo+(i?1:-1));update()});update();openDialog('Фотографии товара',wrap)}
hero.onclick=zoom;hero.onkeydown=e=>{if(e.key==='Enter')zoom()};$('.galleryThumbBottom')?.addEventListener('click',()=>{showPhoto(photo+1);thumbs[photo]?.scrollIntoView({block:'nearest'})});showPhoto(0);
// Quantity and locally persisted basket.
const quantity=$('input[type=number]');if(quantity){quantity.min=1;quantity.value=1;const normalize=()=>quantity.value=String(Math.max(1,Math.min(999,Math.floor(Number(quantity.value)||1))));quantity.addEventListener('change',normalize);$$('a',quantity.parentElement).forEach(a=>a.addEventListener('click',e=>{e.preventDefault();quantity.value=String(Number(quantity.value)+(a.textContent.trim()==='+'?1:-1));normalize()}))}
let basket=read('basket',[]);function basketCount(){const count=basket.reduce((n,p)=>n+p.quantity,0);$$('a').filter(a=>(a.dataset.originalHref||'').includes('/basket')).forEach(a=>{a.setAttribute('aria-label','Корзина '+count);a.dataset.jsCount=count;const n=$('span',a);if(n)n.textContent=count})}
function showBasket(){const wrap=document.createElement('div');const p=document.createElement('p');p.textContent=basket.length?basket.map(x=>x.name+' — '+x.quantity+' шт.').join('\n'):'Корзина пуста';p.style.whiteSpace='pre-line';wrap.append(p);const note=document.createElement('p');note.className='local-disclaimer';note.textContent='Демонстрационная корзина хранится в этом браузере. Оформление заказа не подключено.';wrap.append(note);if(basket.length){const clear=document.createElement('button');clear.className='btn';clear.textContent='Очистить корзину';clear.onclick=()=>{basket=[];write('basket',basket);basketCount();showBasket()};wrap.append(clear)}openDialog('Корзина',wrap)}
$$('button.detail-buy,.product-buy').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();const card=b.closest('.product')||b.closest('[data-product-id]');const name=(card&&$$('a',card).find(a=>a.textContent.trim().length>10)?.textContent.trim())||'Стенд NORDBERG NGT30';const q=b.classList.contains('product-buy')?1:Number(quantity?.value||1);const old=basket.find(p=>p.name===name);if(old)old.quantity+=q;else basket.push({name,quantity:q});write('basket',basket);basketCount();toast('Добавлено в демонстрационную корзину')}));
$$('a').filter(a=>(a.dataset.originalHref||'').includes('/basket')).forEach(a=>a.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();showBasket()},true));basketCount();
let favorite=read('favorite',false);const fav=$('.detail-fav');function updateFav(){if(fav){fav.textContent=favorite?'В избранном':'Добавить в избранное';fav.setAttribute('aria-pressed',String(favorite))}}if(fav){fav.onclick=e=>{e.preventDefault();favorite=!favorite;write('favorite',favorite);updateFav()};updateFav()}
$$('[data-event=copy]').forEach(b=>b.onclick=async()=>{const text=$('span',b)?.textContent||'NGT30';try{await navigator.clipboard.writeText(text);toast('Артикул скопирован')}catch{toast('Артикул: '+text)}});
const cookie=$('.cookie-banner');if(read('cookies',false))cookie?.remove();$('button',cookie||document.createElement('div'))?.addEventListener('click',()=>{write('cookies',true);cookie.remove()});
function localForm(title){const f=document.createElement('form');f.innerHTML='<p class="local-disclaimer">Демонстрационная форма. Заявка не отправляется клиенту.</p><label>Имя<input name="name" required maxlength="100" autocomplete="name"></label><label>Телефон<input name="phone" type="tel" required autocomplete="tel"></label><label>Комментарий<textarea name="message" maxlength="5000"></textarea></label><button class="btn">Сохранить в браузере</button>';f.onsubmit=e=>{e.preventDefault();if(!f.reportValidity())return;write('request',{...Object.fromEntries(new FormData(f)),type:title});dialog.close();toast('Демонстрационная заявка сохранена в этом браузере')};openDialog(title,f)}
$$('[data-modal],.detail-oneclick,.one-click,.modal-link,.modal-link-ajax').filter(e=>!e.closest('#reviews')).forEach(e=>e.addEventListener('click',ev=>{ev.preventDefault();localForm(e.textContent.trim()||'Обратная связь')}));
$$('a[href="#feedback"],a[href="#cheaper"],a[href="#auth"],a[href="#city"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();if(a.hash==='#city'){const div=document.createElement('div');div.innerHTML='<label>Город<input aria-label="Город" value="Ярославль"></label><button class="btn">Выбрать</button>';$('button',div).onclick=()=>{const city=$('input',div).value.trim();if(city){a.textContent=city;write('city',city);dialog.close()}};openDialog('Выберите город',div)}else if(a.hash==='#auth'){const p=document.createElement('p');p.textContent='Личный кабинет требует подключения сервера Рустехники. В демонстрационной копии авторизация отключена.';openDialog('Личный кабинет',p)}else localForm(a.textContent.trim())}));
const one=$$('.detail-right *').find(e=>e.children.length===0&&e.textContent.trim()==='Купить в 1 клик');one?.addEventListener('click',()=>localForm('Купить в 1 клик'));
$$('a[href^="javascript:"]').filter(a=>a.closest('.purchase-options')||a.textContent.match(/РАССРОЧКУ|КРЕДИТ|ЛИЗИНГ/)).forEach(a=>a.onclick=e=>{e.preventDefault();localForm(a.textContent.trim())});
// Reviews are data-driven, deliberately not presented as real customer testimonials.
let reviews=[],reviewIndex=0;
let userRating=read('empty-rating',null);if(!Number.isInteger(userRating)||userRating<1||userRating>5)userRating=null;
const reviewSection=$('#reviews');reviewSection.innerHTML='<div class="reviews-head"><h2 id="reviews-title">Отзывы <span class="review-count">(0)</span></h2><div class="review-actions"><button class="review-arrow review-prev" aria-label="Предыдущий отзыв">←</button><button class="review-arrow review-next" aria-label="Следующий отзыв">→</button></div></div><div class="product-review-summary review-score-summary" role="status" aria-live="polite" hidden></div><div class="review-window"><div class="review-track"></div></div><div class="reviews-empty" hidden><div class="reviews-empty-copy"><p class="reviews-empty-title">Об этом товаре пока нет отзывов</p><p class="reviews-empty-text">Поставьте оценку или поделитесь опытом — оставьте первый отзыв.</p></div><div class="empty-rating-picker"><span class="empty-rating-label">Поставьте оценку</span><div class="empty-rating-stars" role="group" aria-label="Выберите оценку товара"><button type="button" class="empty-rating-star" data-rating="1" aria-label="Оценить на 1 из 5 и оставить отзыв"><svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg></button><button type="button" class="empty-rating-star" data-rating="2" aria-label="Оценить на 2 из 5 и оставить отзыв"><svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg></button><button type="button" class="empty-rating-star" data-rating="3" aria-label="Оценить на 3 из 5 и оставить отзыв"><svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg></button><button type="button" class="empty-rating-star" data-rating="4" aria-label="Оценить на 4 из 5 и оставить отзыв"><svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg></button><button type="button" class="empty-rating-star" data-rating="5" aria-label="Оценить на 5 из 5 и оставить отзыв"><svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg></button></div></div></div><span class="review-status" role="status" aria-live="polite"></span><div class="review-participation"><button type="button" class="btn btn--light review-write">Написать отзыв</button></div>';
const track=$('.review-track'),prev=$('.review-prev'),next=$('.review-next');

function fillProductReviewSummary(element,count,rating,ratingCount=count){
  const total=Number.isInteger(count)&&count>0?count:0;
  const votes=Number.isInteger(ratingCount)&&ratingCount>0?ratingCount:0;
  const average=Number.isFinite(rating)&&rating>=1&&rating<=5?rating:null;
  element.replaceChildren();element.classList.toggle('has-reviews',votes>0);
  const stars=document.createElement('span');stars.className='product-review-stars';stars.style.display='inline-flex';stars.style.gap='2px';stars.setAttribute('aria-hidden','true');
  for(let i=0;i<(votes?5:1);i++){const star=document.createElement('span');star.className='product-review-star';star.textContent='★';
    if(votes){const fill=average===null?0:Math.max(0,Math.min(1,average-i))*100;star.style.background='linear-gradient(90deg,#ffba08 '+fill+'%,#dedede '+fill+'%)';star.style.backgroundClip='text';star.style.webkitBackgroundClip='text';star.style.color='transparent'}stars.append(star)}element.append(stars);
  const text=document.createElement('span');text.textContent=votes?(average===null?'Без оценки':average.toFixed(1))+' · Оценок: '+votes+' | Отзывов: '+total:total?'Без оценки | Отзывов: '+total:'отзывов нет';element.append(text);
  element.setAttribute('aria-label',votes?'Оценка '+average?.toFixed(1)+' из 5, оценок: '+votes+', отзывов: '+total:total?'Отзывов: '+total:'Отзывов нет');
}
const detailReviewSummary=document.createElement('button');detailReviewSummary.type='button';detailReviewSummary.className='product-review-summary detail-review-summary';detailReviewSummary.setAttribute('aria-controls','reviews');
$('h1').after(detailReviewSummary);detailReviewSummary.onclick=()=>{location.hash='reviews';$('#reviews').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
function updateProductReviewSummary(){
  const ratings=reviews.filter(r=>Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5).map(r=>r.rating);
  if(userRating!==null)ratings.push(userRating);
  const average=ratings.length?ratings.reduce((total,n)=>total+n,0)/ratings.length:null;
  fillProductReviewSummary(detailReviewSummary,reviews.length,average,ratings.length);
  const summary=$('.review-score-summary');summary.hidden=ratings.length===0;
  if(ratings.length)fillProductReviewSummary(summary,reviews.length,average,ratings.length);
}
$$('.product').forEach(card=>{
  const title=$('.product-name',card);if(!title)return;
  const summary=document.createElement('div');summary.className='product-review-summary listing-review-summary';
  fillProductReviewSummary(summary,Number(card.dataset.reviewCount),Number(card.dataset.reviewRating));
  const link=title.closest('a');(link||title).after(summary);
});

function perView(){return matchMedia('(max-width:600px)').matches?1:matchMedia('(max-width:1023px)').matches?2:4}
function position(){const empty=reviews.length===0;$('.review-count').textContent='('+reviews.length+')';$('.review-window').hidden=empty;$('.reviews-empty').hidden=!empty;$('.review-status').hidden=empty;reviewSection.classList.toggle('reviews-is-empty',empty);const count=perView();reviewIndex=Math.max(0,Math.min(reviewIndex,Math.max(0,reviews.length-count)));const card=$('.review-card',track);const step=card?card.getBoundingClientRect().width+parseFloat(getComputedStyle(track).gap):0;track.style.transform=`translateX(${-reviewIndex*step}px)`;prev.disabled=reviewIndex===0;next.disabled=reviewIndex>=reviews.length-count;$('.review-actions').hidden=reviews.length<=4&&reviews.length<=count;$$('.review-card',track).forEach((c,i)=>{const hidden=i<reviewIndex||i>=reviewIndex+count;c.inert=hidden;c.setAttribute('aria-hidden',String(hidden))});$('.review-status').textContent=reviews.length?`${reviewIndex+1}–${Math.min(reviewIndex+count,reviews.length)} из ${reviews.length}`:'Пока нет отзывов';}
function clampButtons(){$$('.review-card',track).forEach(c=>{const p=$('.review-text',c),b=$('.review-more',c);if(b.getAttribute('aria-expanded')!=='true')b.hidden=p.scrollHeight<=p.clientHeight+1})}
function reviewDate(value,className){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value))return null;
  const date=new Date(value.length===10?value+'T12:00:00Z':value);if(Number.isNaN(date.getTime()))return null;
  const time=document.createElement('time');time.className=className;time.dateTime=value;
  time.textContent=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Moscow'}).format(date);return time;
}
function renderReviews(){
  updateProductReviewSummary();
  ReviewPhotos.clearCards();track.replaceChildren();
  for(const [i,r] of reviews.entries()){
    const card=document.createElement('article');card.className='review-card'+(r.featured?' featured':'');
    const header=document.createElement('header');header.className='review-card-head';
    const name=document.createElement('div');name.className='review-name';name.textContent=r.name?.trim()||'Гость';header.append(name);
    const meta=document.createElement('div');meta.className='review-meta';
    if(Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5){
      const rating=document.createElement('span');rating.className='review-rating';rating.setAttribute('role','img');rating.setAttribute('aria-label','Оценка '+r.rating+' из 5');
      for(let n=1;n<=5;n++){const star=document.createElement('span');star.className=n<=r.rating?'star filled':'star';star.textContent='★';star.setAttribute('aria-hidden','true');rating.append(star)}meta.append(rating);
    }
    const date=reviewDate(r.date,'review-date');if(date)meta.append(date);if(meta.childNodes.length)header.append(meta);
    if(r.demo){const badge=document.createElement('span');badge.className='review-demo';badge.textContent='Демонстрационный отзыв';header.append(badge)}card.append(header);
    const p=document.createElement('p');p.className='review-text collapsed';p.textContent=r.text;p.id='review-text-'+i;card.append(p);
    const b=document.createElement('button');b.className='review-more';b.textContent='Читать весь отзыв';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',p.id);
    b.onclick=()=>{const expanded=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(expanded));p.classList.toggle('collapsed',!expanded);b.textContent=expanded?'Свернуть':'Читать весь отзыв'};card.append(b);
    const footer=document.createElement('div');footer.className='review-card-footer';card.append(footer);
    if(r.reply&&typeof r.reply.text==='string'&&r.reply.text.trim()){
      const reply=document.createElement('div');reply.className='review-reply';
      const title=document.createElement('div');title.className='review-reply-title';title.textContent='Ответ Рустехники';reply.append(title);
      const replyDate=reviewDate(r.reply.date,'review-reply-date');if(replyDate)reply.append(replyDate);
      const text=document.createElement('p');text.className='review-reply-text';text.textContent=r.reply.text;reply.append(text);footer.append(reply);
    }
    track.append(card);ReviewPhotos.mount(card,r);
  }
  position();requestAnimationFrame(clampButtons);anchorHeadings();
}
prev.onclick=()=>{reviewIndex--;position()};next.onclick=()=>{reviewIndex++;position()};window.addEventListener('resize',()=>{position();clampButtons()});
$('.review-write').onclick=()=>{
const f=document.createElement('form');f.className='review-form';
f.innerHTML='<div class="review-product"><img class="review-product-image" alt=""><div class="review-product-info"><div class="review-product-meta"><span>Арт. NGT30</span></div><div class="review-product-name"></div><div class="review-product-price"></div></div></div><label class="review-form-label" for="review-name">Имя</label><input id="review-name" name="name" type="text" maxlength="100" autocomplete="given-name"><label class="review-form-label" for="review-message">Текст отзыва</label><textarea id="review-message" name="text" maxlength="10000" required></textarea><button type="submit" class="btn">Отправить</button>';
$('.review-product-image',f).src=images[0].src;$('.review-product-image',f).alt=images[0].alt;
$('.review-product-name',f).textContent=$('h1').textContent.trim();
$('.review-product-price',f).textContent=$('.detail-right .creditprice')?.textContent.trim()||'130 400 ₽';
f.onsubmit=async e=>{e.preventDefault();if(!Number(f.elements.rating.value)){ratingField.classList.add('rating-invalid');ratingField.querySelector('input').focus();ratingField.querySelector('.rating-hint').textContent='Выберите оценку от 1 до 5';return}const text=f.elements.text.value.trim();if(!text){f.elements.text.setCustomValidity('Введите текст отзыва');f.reportValidity();return}const submit=$('button[type=submit]',f);if(submit.disabled)return;submit.disabled=true;let photoIds;try{photoIds=await attachments.save()}catch{submit.disabled=false;toast('Не удалось сохранить фото. Проверьте свободное место в браузере и повторите.');return}const rating=Number(f.elements.rating.value);if(!Number.isInteger(rating)||rating<1||rating>5){submit.disabled=false;f.reportValidity();return}const r={name:f.elements.name.value.trim()||'Гость',text,rating,date:new Date().toISOString(),local:true,photoIds};const local=read('empty-reviews',[]);local.push(r);write('empty-reviews',local);reviews.push(r);reviewIndex=Math.max(0,reviews.length-perView());renderReviews();dialog.close();toast('Отзыв сохранён в этом браузере')};
const ratingField=document.createElement('fieldset');ratingField.className='review-rating-field';
ratingField.innerHTML='<legend>Ваша оценка <span aria-hidden="true">*</span></legend><div class="rating-options" role="radiogroup" aria-label="Ваша оценка" aria-required="true">'+[1,2,3,4,5].map(n=>'<label class="rating-option"><input type="radio" name="rating" value="'+n+'" aria-label="'+n+' из 5"><svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg></label>').join('')+'</div><span class="rating-hint" aria-live="polite">Поставьте оценку</span>';
f.querySelector('.review-product').after(ratingField);
function paintFormRating(value){
  ratingField.querySelectorAll('.rating-option').forEach((label,i)=>label.classList.toggle('selected',i<value));
  ratingField.querySelector('.rating-hint').textContent=value?'Ваша оценка: '+value+' из 5':'Поставьте оценку';
}
const selectedRating=()=>Number(f.elements.rating.value)||0;
ratingField.querySelectorAll('.rating-option').forEach(label=>{
  const input=label.querySelector('input');
  function preview(){if(!selectedRating())paintFormRating(Number(input.value))}
  label.addEventListener('pointerenter',preview);input.addEventListener('focus',preview);
  input.addEventListener('blur',()=>paintFormRating(selectedRating()));
});
ratingField.querySelector('.rating-options').addEventListener('pointerleave',()=>paintFormRating(selectedRating()));
f.addEventListener('change',e=>{if(e.target.name==='rating'){
  const value=selectedRating();paintFormRating(value);showEmptyRating(value,true);
  ratingField.classList.remove('rating-invalid');
}});
f.elements.text.oninput=()=>f.elements.text.setCustomValidity('');
openDialog('Написать отзыв',f);const attachments=ReviewPhotos.attach(f);
};
function showEmptyRating(value,commit=false){
  const group=$('.empty-rating-stars',reviewSection);if(!group)return;
  if(commit)group.dataset.selected=String(value);
  $$('.empty-rating-star',group).forEach(star=>{
    const n=Number(star.dataset.rating);star.classList.toggle('selected',n<=value);
    star.setAttribute('aria-pressed',String(n===Number(group.dataset.selected)));
  });
  $('.empty-rating-label',reviewSection).textContent=value?'Ваша оценка: '+value+' из 5':'Поставьте оценку';
}
$$('.empty-rating-star',reviewSection).forEach(button=>{
  const group=button.parentElement;
  button.setAttribute('aria-pressed','false');
  function preview(){if(!Number(group.dataset.selected))showEmptyRating(Number(button.dataset.rating))}
  button.addEventListener('pointerenter',preview);button.addEventListener('focus',preview);
  button.addEventListener('blur',()=>showEmptyRating(Number(group.dataset.selected)||0));
  button.addEventListener('click',()=>{
    const value=Number(button.dataset.rating);showEmptyRating(value,true);
    $('.review-write').click();
    const input=$('.review-form input[name="rating"][value="'+value+'"]',dialog);
    if(input){input.checked=true;input.dispatchEvent(new Event('change',{bubbles:true}));input.focus()}
  });
});
$('.empty-rating-stars',reviewSection)?.addEventListener('pointerleave',event=>showEmptyRating(Number(event.currentTarget.dataset.selected)||0));

fetch('reviews-empty.json?v=20261209-1').then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{reviews=[...data,...read('empty-reviews',[])];renderReviews()}).catch(()=>{reviews=read('empty-reviews',[]);renderReviews();toast('Не удалось загрузить отзывы. Обновите страницу.')});
// Similar products remain on this page, their arrow advances one card.
const similar=$('.products-slider .swiper-wrapper')||$$('.swiper-wrapper').find(e=>e.closest('.main')&&e.querySelector('.product-buy'));
if(similar){similar.classList.add('similar-local-track');similar.style.transform='none';let pos=0;const outer=similar.closest('.swiper-container')?.parentElement||similar.parentElement;$$('.swiper-button',outer).forEach((b,i)=>b.addEventListener('click',()=>{const cards=[...similar.children],w=cards[0]?.getBoundingClientRect().width||0;pos=Math.max(0,Math.min(pos+(b.classList.contains('swiper-button-prev')?-1:1),cards.length-perView()));similar.scrollTo({left:pos*(w+24),behavior:'smooth'})}))}
$('.button--up')?.addEventListener('click',e=>{e.preventDefault();window.scrollTo({top:0,behavior:'smooth'})});
if(location.hash)requestAnimationFrame(()=>document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView());
})();
