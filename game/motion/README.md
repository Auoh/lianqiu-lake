# 角色步态素材

主角步行与奔跑的上身曲线取自 [CMU Motion Capture Database](https://mocap.cs.cmu.edu/) 的 07_01 和 09_01。数据库的建设经费来自 NSF EIA-0196217。原站许可允许在产品中使用这些数据，禁止直接转售动捕数据或其转换版本。请保留来源说明。本项目不附带原始 ASF、AMC。

常规构建直接读取 curves.json。Blender 生成的两组九通道循环各有 32 个采样，角度单位为毫弧度。运行时按角色位移驱动躯干、肩、肘的动作，走跑之间连续混合。下肢、转向、急停、跳跃和入座仍由游戏控制。两条动捕都没有用来生成面部、手指或上车动画。

如需重新生成曲线，在项目根目录用 PowerShell 执行以下命令，最后一行的 blender 可替换成本机可执行文件路径。bake.py 会核验四份文件的 SHA-256。

```powershell
New-Item -ItemType Directory -Force tmp/motion
foreach ($id in '07','09') {
    foreach ($file in "$id.asf","${id}_01.amc") {
        curl.exe -fLsS --max-time 60 -o "tmp/motion/$file" "https://mocap.cs.cmu.edu/subjects/$id/$file"
        if ($LASTEXITCODE -ne 0) { throw $file }
    }
}
blender --background --factory-startup --python-exit-code 1 --python game/motion/bake.py -- tmp/motion
```
