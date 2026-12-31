"""Desktop game UI/geometry smoke test; requires PySide6-Essentials."""
import os
import tempfile
from pathlib import Path
from PySide6.QtCore import QUrl, QPoint, QPointF, Qt
from PySide6.QtGui import QGuiApplication
from PySide6.QtQuick import QQuickView
from PySide6.QtTest import QTest

app=QGuiApplication([])
view=QQuickView()
view.setResizeMode(QQuickView.ResizeMode.SizeRootObjectToView)
warnings=[]
view.engine().warnings.connect(lambda errors:warnings.extend(e.toString() for e in errors))
with tempfile.TemporaryDirectory() as d:
    view.engine().setOfflineStoragePath(d)
    source=Path(__file__).resolve().parents[1]/"qml/Desktop.qml"
    view.setSource(QUrl.fromLocalFile(str(source)))
    assert view.status()==QQuickView.Status.Ready,[e.toString() for e in view.errors()]
    view.resize(748,840)
    view.show()
    app.processEvents()
    root=view.rootObject()
    def item(name):
        def walk(o):
            if o.objectName()==name:return o
            for child in o.childItems():
                result=walk(child)
                if result is not None:return result
            return None
        found=walk(root)
        assert found is not None,name
        return found
    def frame():return root.property("frame").toVariant()
    def click(name):
        o=item(name)
        assert o.property("visible") and o.property("enabled"),name
        p=o.mapToScene(QPointF(o.width()/2,o.height()/2))
        QTest.mouseClick(view,Qt.MouseButton.LeftButton,Qt.KeyboardModifier.NoModifier,QPoint(round(p.x()),round(p.y())))
        app.processEvents()
    assert frame()["status"]=="ready"
    assert item("playField").width()==716 and item("playField").height()==680
    click("overlayAction")
    assert frame()["status"]=="serve"
    x=frame()["paddle"]
    click("leftButton")
    assert frame()["paddle"]<x
    click("rightButton")
    click("launchButton")
    assert frame()["status"]=="playing"
    QTest.qWait(120)
    click("pauseButton")
    assert frame()["status"]=="paused"
    click("overlayAction")
    assert frame()["status"]=="playing"
    if os.environ.get("ARKANOID_SCREENSHOT"):
        assert view.grabWindow().save(os.environ["ARKANOID_SCREENSHOT"])
    for w,h in [(748,856),(748,330),(640,720),(400,500)]:
        view.resize(w,h);app.processEvents()
        assert abs(item("gameStage").property("scale")-min(w/748,h/840))<.0001
        for n in ("playField","paddle","leftButton","launchButton","rightButton"):
            o=item(n);a=o.mapToScene(QPointF(0,0));b=o.mapToScene(QPointF(o.width(),o.height()))
            assert a.x()>=-.01 and a.y()>=-.01 and b.x()<=w+.01 and b.y()<=h+.01,(n,a,b)
    assert not warnings,warnings
    view.close()
    app.processEvents()
print("PASS desktop QML: start, steer, launch, pause, resume, scaled bounds.")
