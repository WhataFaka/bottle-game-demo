/* Wall-clock timing rules shared by timed attempts and their tests. */
(() => {
  function createDeadline(startedAt,durationSeconds){
    if(!Number.isFinite(startedAt)||!Number.isFinite(durationSeconds)||durationSeconds<=0)throw new RangeError('Invalid timed challenge duration');
    return Math.ceil(startedAt+durationSeconds*1000);
  }
  function remaining(deadlineAt,now=Date.now()){
    if(!Number.isFinite(deadlineAt)||!Number.isFinite(now))return 0;
    return Math.max(0,deadlineAt-now);
  }
  function expired(deadlineAt,now=Date.now()){return Number.isFinite(deadlineAt)&&now>=deadlineAt}
  function acceptedBeforeDeadline(deadlineAt,acceptedAt){return Number.isFinite(deadlineAt)&&Number.isFinite(acceptedAt)&&acceptedAt<deadlineAt}
  window.GameLevelTimer={createDeadline,remaining,expired,acceptedBeforeDeadline};
})();
