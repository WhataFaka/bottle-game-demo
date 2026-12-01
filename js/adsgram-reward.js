/* Lazy, click-triggered AdsGram Reward integration. */
(() => {
  const SDK_URL='https://sad.adsgram.ai/js/sad.min.js';
  function createReward({config=window.GameAdsConfig||{},windowRef=window,documentRef=document,onBusy=()=>{},onReward=()=>{},onUnavailable=()=>{},onClose=()=>{}}={}){
    let controller=null,loadingSdk=null,pending=null;
    function loadSdk(){
      if(windowRef.Adsgram)return Promise.resolve(windowRef.Adsgram);
      if(loadingSdk)return loadingSdk;
      loadingSdk=new Promise((resolve,reject)=>{
        const script=documentRef.createElement('script');script.src=SDK_URL;script.async=true;script.dataset.adsgramSdk='true';
        script.onload=()=>windowRef.Adsgram?resolve(windowRef.Adsgram):reject(new Error('AdsGram SDK did not initialize'));
        script.onerror=()=>reject(new Error('AdsGram SDK failed to load'));
        documentRef.head.append(script);
      });
      loadingSdk=loadingSdk.catch(error=>{loadingSdk=null;throw error});
      return loadingSdk;
    }
    function finish(result,token){
      if(token.finished)return;token.finished=true;
      if(result?.done===true){onReward(token.context);return}
      if(result?.done===false){onClose(token.context);return}
      onUnavailable(undefined,token.context);
    }
    function play(context){
      if(pending)return pending;
      if(typeof config.blockId!=='string'||!config.blockId.trim()){onUnavailable('config',context);return Promise.resolve({status:'unconfigured'})}
      onBusy(true,context);const token={finished:false,context};
      pending=(async()=>{
        try{
          const sdk=await loadSdk();
          if(!controller)controller=sdk.init({blockId:config.blockId.trim(),debug:config.testMode===true});
          if(!controller||typeof controller.show!=='function')throw new Error('AdsGram Reward controller unavailable');
          let result;
          try{result=await controller.show()}catch(error){
            if(error?.done===false){finish(error,token);return {status:'closed'}}
            if(error?.state==='load'){onUnavailable(error,token.context);token.finished=true;return {status:'unavailable'}}
            finish(error,token);return {status:'closed'}
          }
          finish(result,token);return {status:result?.done===true?'rewarded':result?.done===false?'closed':'unavailable'};
        }catch(error){if(!token.finished){token.finished=true;onUnavailable(error,token.context)}return {status:'unavailable',error}}
      })().finally(()=>{pending=null;onBusy(false,token.context)});
      return pending;
    }
    return {play,get busy(){return Boolean(pending)}};
  }
  window.GameAdsGramReward={SDK_URL,createReward};
})();
