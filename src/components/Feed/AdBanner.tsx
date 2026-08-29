import { useEffect, useRef } from 'react';

export function AdBanner() {
  const adContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!adContainerRef.current) return;
    
    // Clear container
    adContainerRef.current.innerHTML = '';
    
    // Create Altervista script block
    const adScript = document.createElement('script');
    adScript.innerHTML = `
      !function(d,l,e,s,c){
        e=d.createElement("script");
        e.src="//en.ad.altervista.org/js.ad/size=300X250/?ref="+encodeURIComponent(l.hostname+l.pathname)+"&r="+Date.now();
        s=d.scripts;
        c=d.currentScript||s[s.length-1];
        c.parentNode.insertBefore(e,c)
      }(document,location);
    `;
    
    adContainerRef.current.appendChild(adScript);
  }, []);

  return (
    <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 flex flex-col items-center justify-center min-h-[290px] shadow-sm relative overflow-hidden">
      <div className="text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-2">Advertisement</div>
      <div 
        ref={adContainerRef} 
        className="w-[300px] h-[250px] bg-white rounded-lg flex items-center justify-center border border-gray-100 overflow-hidden shadow-inner"
        id="altervista-ad-container"
      />
    </div>
  );
}
