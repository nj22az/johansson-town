"""Actual normal-process logger with unconditional final source/dependency/baseline check."""
from pathlib import Path
import datetime,json,os,shutil,subprocess,sys,time,traceback
from shared import BASE,HERE,sha,preflight,integrity,actual_outputs
STATUS=BASE/'logs/native-export.status.json';LOG=BASE/'logs/native-export.log'
before=None;after=None;error=None;child=None;native_exit=None;outputs={};p=None;started=None;closed=None
launch={'loggerArgv':sys.argv,'loggerCwd':os.getcwd(),'loggerPWD':os.environ.get('PWD'),'loggerPID':os.getpid(),'loggerScriptSha256':sha(__file__)}
# Preserve any previous attempted run; rejected relaunch gets its own failure receipt.
if STATUS.exists()or LOG.exists():
 STATUS=BASE/'logs'/('rejected-native-launch-'+str(os.getpid())+'-'+str(time.time_ns())+'.json');error={'name':'FreshOutputError','message':'Original native status/log already exists'}
try:
 if error:raise RuntimeError(error['message'])
 reserve=BASE/'logs/native-export.reserve.json'
 try:
  with reserve.open('x')as handle:json.dump({'loggerPID':os.getpid(),'loggerCwd':os.getcwd(),'loggerPWD':os.environ.get('PWD'),'loggerArgv':sys.argv,'scriptSha256':sha(__file__)},handle,indent=2);handle.write('\n')
 except FileExistsError:
  STATUS=BASE/'logs'/('rejected-reservation-'+str(os.getpid())+'-'+str(time.time_ns())+'.json')
  raise RuntimeError('Native launch already reserved; no reuse or second attempt')
 launch['reservation']=str(reserve);launch['reservationSha256']=sha(reserve)
 p=preflight();town=Path(p['town']);before=integrity(False)
 if not before['pass']:raise RuntimeError('Before-native immutable input check failed')
 if Path.cwd().resolve()!=town.resolve():raise RuntimeError('Logger must actually run in the reviewed Town cwd')
 if Path(p['freshNativeOutput']).exists():raise RuntimeError('Native output directory must be fresh')
 env=dict(os.environ);env.update(p['futureExplicitEnvironment']);env['PWD']=str(town)
 node=shutil.which('node',path=env.get('PATH'))
 if node!=p['nodePathResolution']:raise RuntimeError('Actual PATH resolves a different Node executable')
 launch.update(argv=p['futureNormalCommand'],cwd=str(town),childPWD=env['PWD'],nodeResolution=node,
  childEnvironment={k:env.get(k)for k in ['PATH','PWD','PYTHONDONTWRITEBYTECODE','TOWN_CHROMIUM_PATH']})
 started=datetime.datetime.now(datetime.timezone.utc).isoformat()
 with LOG.open('x')as log:
  child=subprocess.Popen(p['futureNormalCommand'],cwd=town,env=env,stdout=log,stderr=subprocess.STDOUT)
  launch['nativePID']=child.pid;print(json.dumps({'status':'NORMAL_NATIVE_EXPORT_STARTED','pid':child.pid,'cwd':str(town),'log':str(LOG)}),flush=True)
  native_exit=child.wait()
except Exception as exc:error={'name':type(exc).__name__,'message':str(exc),'traceback':traceback.format_exc()}
finally:
 # Always run independently of native/precheck/parser/Popen success.
 after=integrity(True);closed=datetime.datetime.now(datetime.timezone.utc).isoformat()
 if p and native_exit==0:
  try:outputs=actual_outputs(p)
  except Exception as exc:
   if error is None:error={'name':type(exc).__name__,'message':str(exc),'traceback':traceback.format_exc()}
 if not after['pass']and error is None:error={'name':'IntegrityError','message':'After-native immutable inputs changed'}
 if before and before.get('executionSealSha256')!=after.get('executionSealSha256')and error is None:error={'name':'IntegrityError','message':'Execution seal changed across native command'}
 if launch.get('reservationSha256')and error is None:
  try:
   if sha(launch['reservation'])!=launch['reservationSha256']:raise RuntimeError('Native launch reservation changed')
  except Exception as exc:error={'name':type(exc).__name__,'message':str(exc)}
 receipt={'status':'NORMAL_NATIVE_EXPORT_CLOSED_NOT_NUMERIC_ACCEPTANCE'if error is None and native_exit==0 else'FAILED_RETAINED',
  'launch':launch,'startedUTC':started,'closedUTC':closed,'nativeExitCode':native_exit,'before':before,'after':after,'error':error,'outputs':outputs,
  'stdoutStderr':{'path':str(LOG),'sha256':sha(LOG)if LOG.exists()else None},'onlyGeneratedCandidateWritesAllowed':['src/avatars/motions/drink-can.js','tests/drink-can.verify.json']}
 with STATUS.open('x')as handle:json.dump(receipt,handle,indent=2);handle.write('\n')
 print(json.dumps({'status':receipt['status'],'nativePID':launch.get('nativePID'),'nativeExitCode':native_exit,'statusFile':str(STATUS),'statusSha256':sha(STATUS),'beforePass':bool(before and before['pass']),'afterPass':after['pass'],'error':error}),flush=True)
if error is not None or native_exit!=0:raise SystemExit(1)
