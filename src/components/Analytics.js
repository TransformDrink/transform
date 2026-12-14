import Script from 'next/script';

const GTM = process.env.NEXT_PUBLIC_GTM_ID;   // GTM-XXXXXXX
const GA = process.env.NEXT_PUBLIC_GA_ID;     // G-XXXXXXXXXX (only needed when GA4 is NOT loaded through GTM)

/**
 * Google Tag Manager and/or GA4. Both are optional and read from env, so nothing loads
 * locally or on previews unless the IDs are set. If GA4 is configured as a tag inside the
 * GTM container, leave NEXT_PUBLIC_GA_ID empty to avoid double counting.
 */
export default function Analytics() {
  if (!GTM && !GA) return null;
  return (
    <>
      {GTM && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM}');`}
        </Script>
      )}
      {GA && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA}',{send_page_view:true});`}
          </Script>
        </>
      )}
    </>
  );
}

/** <noscript> fallback for GTM; render right after <body>. */
export function GtmNoScript() {
  if (!GTM) return null;
  return (
    <noscript>
      <iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM}`} height="0" width="0" style={{ display: 'none', visibility: 'hidden' }} title="gtm" />
    </noscript>
  );
}
