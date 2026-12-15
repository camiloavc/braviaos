import sys, tempfile, time, types, uuid, unittest, os
from pathlib import Path
from unittest.mock import Mock, patch
for key,symbol in [('adb_shell.adb_device','AdbDeviceTcp'),('adb_shell.auth.keygen','keygen'),('adb_shell.auth.sign_pythonrsa','PythonRSASigner')]:
    module=types.ModuleType(key)
    setattr(module,symbol,Mock(side_effect=AssertionError("real ADB forbidden")))
    sys.modules[key]=module
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import nova_tv_agent as agent
class Test(unittest.TestCase):
    def test_pair(self):
        with tempfile.TemporaryDirectory() as d,patch.object(agent,'DIR',Path(d)):
            token='z'*43
            host=agent.TV_HOST
            self.assertFalse(agent.authenticate(host,token,time.time()))
            (Path(d)/'pair-window').touch()
            self.assertFalse(agent.authenticate(host,token,time.time()+190))
            self.assertFalse(agent.authenticate('unknown',token,time.time()))
            self.assertTrue(agent.authenticate(host,token,time.time()))
            self.assertTrue(agent.authenticate(host,token,time.time()+900))
            self.assertFalse(agent.authenticate(host,'y'*43,time.time()))
    @patch.object(agent,'open_tv_connection')
    @patch.object(agent,'capture_jpeg_b64',return_value=('fake',50000))
    @patch.object(agent,'suggest',return_value={'hint':'RIGHT'})
    @patch.object(agent.time,'sleep',return_value=None)
    def test_single(self,sleep,suggest,capture,connect):
        pkg='com.wbd.stream'
        req=dict(time=int(time.time()*1000),pkg=pkg,nonce=str(uuid.uuid4()))
        for bad in [dict(pkg='android'),dict(time=1),dict(history=[]),dict(goal='x'),dict(nonce='')]:
            self.assertIsNone(agent.assist({**req,**bad}))
        connect.assert_not_called()
        connect.return_value.shell.return_value='mCurrentFocus=Window{abcd u0 com.wbd.stream/.Home}'
        self.assertEqual(agent.assist(req),'RIGHT')
        self.assertIsNone(agent.assist(req))
        capture.assert_called_once()
        suggest.assert_called_once_with("fake")
        connect.return_value.shell.return_value='mCurrentFocus=Window{abcd u0 com.braviaos.launcher/.MainActivity}'
        self.assertIsNone(agent.assist({**req,'nonce':str(uuid.uuid4())}))
        capture.assert_called_once()
        connect.return_value.shell.side_effect=['mCurrentFocus=Window{abcd u0 com.wbd.stream/.Home}','mCurrentFocus=Window{abcd u0 other/.Home}']
        self.assertIsNone(agent.assist({**req,'nonce':str(uuid.uuid4())}))
        suggest.assert_called_once()
    def test_display(self):
        device=Mock()
        ok='  mCurrentFocus=Window{123 u0 com.wbd.stream/.Home}'
        device.shell.return_value='  mCurrentFocus=null\n'+ok+'\n'
        self.assertTrue(agent.foreground(device,'com.wbd.stream'))
        device.shell.return_value=ok+'\n  mCurrentFocus=Window{123 u0 com.other/.Secure}'
        self.assertFalse(agent.foreground(device,'com.wbd.stream'))
        device.shell.return_value='  mCurrentFocus=null'
        self.assertFalse(agent.foreground(device,'com.wbd.stream'))
    def test_no_history(self):
        for bad in [dict(history=[]),dict(input=[{}]),dict(model='unknown')]:
            with self.assertRaises(ValueError):
                agent.forward('/v30/dialog',dict({'input':'test','model':'gemini-4-neon'},**bad))
if __name__=='__main__':
    unittest.main()
