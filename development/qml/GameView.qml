import QtQuick 2.0
import "Engine.js" as Engine

Rectangle {
    id: root
    width: 748; height: 840; color: "#0b1624"
    property var game: new Engine.Game()
    property var frame: game.frame()
    property var store: null
    property int savedBest: 0
    property int savedUnlocked: 1
    property int direction: 0
    property real scaleUnit: Math.min(width/748,height/840)
    function sync() {
        frame=game.frame()
        if(frame.best!==savedBest || frame.unlocked!==savedUnlocked) saveDelay.restart()
    }
    function save() {
        if(store) {
            try { store.save(game.best,game.unlocked); savedBest=game.best; savedUnlocked=game.unlocked }
            catch(e) { store=null }
        }
    }
    Component.onCompleted: {
        var component=Qt.createComponent("RecordStore.qml");
        if(component.status===Component.Ready){
            try { store=component.createObject(root); var progress=store.load(); game.progress(progress.best,progress.unlocked); savedBest=game.best; savedUnlocked=game.unlocked; sync() }
            catch(e){ store=null }
        }
    }
    Component.onDestruction: save()
    function action(){if(visible&&enabled){game.action(); sync()}}
    function pause(){direction=0;game.pause();sync();save()}
    function toggle(){if(visible&&enabled){game.toggle();sync()}}
    function moveTo(px){if(visible&&enabled){game.moveTo(px);sync()}}
    function move(dx){if(visible&&enabled){game.move(dx);sync()}}
    function selectLevel(delta){if(visible&&enabled){game.selectLevel(delta);sync()}}
    onVisibleChanged: if(!visible) pause()
    onEnabledChanged: if(!enabled) pause()
    Timer { id: saveDelay; interval: 800; repeat: false; onTriggered: root.save() }
    // Fixed physics steps, about 30 visual updates per second on the IHU.
    Timer {
        interval: 33; repeat: true
        running: root.visible && root.enabled && (root.frame.status==="playing" || root.frame.status==="serve")
        onTriggered: {
            if(root.direction) root.game.move(root.direction*18)
            root.game.tick(.033); root.sync()
            if(root.frame.status!=="playing" && root.frame.status!=="serve")root.direction=0
        }
    }
    focus: true
    Keys.onPressed: {
        if(event.key===Qt.Key_Left)root.move(-26)
        else if(event.key===Qt.Key_Right)root.move(26)
        else if(event.key===Qt.Key_Space)root.action()
        else if(event.key===Qt.Key_P)root.toggle()
        else return
        event.accepted=true
    }
    Item {
        id: stage
        objectName: "gameStage"
        width: 748; height: 840; anchors.centerIn: parent; scale: root.scaleUnit
        Text { x: 20; y: 13; text: "Arkanoid"; color: "#edf3f7"; font.pixelSize: 30; font.bold: true }
        Repeater {
            model: ["WYNIK","POZIOM","ŻYCIA"]
            Rectangle {
                x: 181+index*145; y: 8; width: 136; height: 52; radius: 8; color: "#16293a"
                Text { x:12; y:4; text:modelData; font.pixelSize:12; color:"#92abba" }
                Text {
                    x:12; y:21; width:112; height:27
                    text: [root.frame.score,root.frame.level,root.frame.lives][index]
                    color:index===2?"#ef8c94":"#edf3f7"; font.pixelSize:22; font.bold:true
                    fontSizeMode:Text.Fit; minimumPixelSize:12
                }
            }
        }
        GameButton {
            objectName:"pauseButton"; x:619; y:8; width:113; height:52
            label:root.frame.status==="paused"?"Wznów":"Pauza"
            enabled:root.frame.status==="playing"||root.frame.status==="paused"
            onClicked:root.toggle()
        }
        Rectangle {
            id: field
            objectName: "playField"
            x:16; y:72; width:Engine.WIDTH; height:Engine.HEIGHT; radius:10
            color:"#0e1e2d"; border.color:"#345163"; border.width:2; clip:true
            Repeater {
                model: Engine.COLS*Engine.ROWS
                Rectangle {
                    property int hp: root.frame.bricks[index]
                    x:Engine.BX+(index%Engine.COLS)*Engine.DX
                    y:Engine.BY+Math.floor(index/Engine.COLS)*Engine.DY
                    width:Engine.BW; height:Engine.BH; radius:5
                    visible:hp!==0; color:hp<0?"#879aaa":Engine.COLORS[Math.floor(index/Engine.COLS)]
                    border.color:hp>1?"#edf3f7":color; border.width:hp>1?2:0
                    Rectangle { x:3; y:4; width:parent.width-6; height:3; radius:1; color:"#ffffff"; opacity:.23 }
                    Text { anchors.centerIn:parent; visible:hp>1; text:hp; font.bold:true; font.pixelSize:14; color:"#132631" }
                }
            }
            Repeater {
                model: 3
                Rectangle {
                    property var ball: index<root.frame.balls.length?root.frame.balls[index]:null
                    visible:ball!==null
                    width:Engine.R*2; height:width; radius:width/2
                    x:ball?ball.x-width/2:0; y:ball?ball.y-height/2:0
                    color:"#edf3f7"
                }
            }
            Repeater {
                model:6
                Rectangle {
                    property var bonus: index<root.frame.bonuses.length?root.frame.bonuses[index]:null
                    width:42; height:42; radius:9; visible:bonus!==null
                    x:bonus?bonus.x-width/2:0; y:bonus?bonus.y-height/2:0
                    color:"#1d755f"; border.color:"#75ddcb"; border.width:2
                    Text { anchors.centerIn:parent; color:"#b8ffe7"; font.pixelSize:20; font.bold:true; text:parent.bonus?({wide:"↔",slow:"S",multi:"2×",life:"+1",points:"+150"})[parent.bonus.kind]:"" }
                }
            }
            Rectangle {
                objectName:"paddle"
                x:root.frame.paddle-width/2; y:Engine.PY
                width:root.frame.paddleWidth; height:Engine.PH; radius:height/2; color:"#75ddcb"
                Rectangle {x:11;y:3;width:parent.width-22;height:5;radius:2.5;color:"#c6fff1"}
            }
            Text { anchors.horizontalCenter:parent.horizontalCenter; y:field.height-110; text:root.frame.notice; color:"#75ddcb"; font.pixelSize:22; font.bold:true }
            MouseArea {
                anchors.fill:parent
                enabled:root.frame.status==="playing"||root.frame.status==="serve"
                onPressed:root.moveTo(mouse.x)
                onPositionChanged:if(pressed)root.moveTo(mouse.x)
            }
            Rectangle {
                anchors.fill:parent; radius:8; color:"#df0b1624"
                visible: ["ready","paused","cleared","over","won"].indexOf(root.frame.status)>=0
                Column {
                    anchors.centerIn:parent; width:430; spacing:14
                    Text {
                        width:parent.width; horizontalAlignment:Text.AlignHCenter
                        text:({ready:"Arkanoid",paused:"Pauza",cleared:"Poziom ukończony!",over:"Koniec gry",won:"Wszystkie poziomy ukończone!"})[root.frame.status]||""
                        color:"#edf3f7"; font.bold:true; font.pixelSize:32; wrapMode:Text.WordWrap
                    }
                    Text { width:parent.width; horizontalAlignment:Text.AlignHCenter; text:"Rekord: "+root.frame.best+"  •  Odblokowane: "+root.frame.unlocked+"/20"; color:"#a9bfce"; font.pixelSize:20 }
                    Row {
                        anchors.horizontalCenter:parent.horizontalCenter; spacing:12
                        visible:root.frame.status==="ready"||root.frame.status==="over"||root.frame.status==="won"
                        GameButton {width:64;height:52;label:"‹";enabled:root.frame.level>1;onClicked:root.selectLevel(-1)}
                        Text {width:184;height:52;verticalAlignment:Text.AlignVCenter;horizontalAlignment:Text.AlignHCenter;text:"Poziom "+root.frame.level;color:"#edf3f7";font.pixelSize:22}
                        GameButton {width:64;height:52;label:"›";enabled:root.frame.level<root.frame.unlocked;onClicked:root.selectLevel(1)}
                    }
                    GameButton {
                        objectName:"overlayAction"; width:parent.width;height:62;primary:true
                        label:root.frame.status==="paused"?"Wznów":root.frame.status==="cleared"?"Następny poziom":"Graj"
                        onClicked:root.action()
                    }
                }
            }
        }
        // Large touch targets, including press-and-hold.
        GameButton {
            objectName:"leftButton"; x:16;y:766;width:224;height:64;label:"← Lewo"
            enabled:root.frame.status==="serve"||root.frame.status==="playing"
            holdDirection:-1; onClicked:root.move(-24)
            onHoldingChanged:root.direction=holding?-1:root.direction===-1?0:root.direction
        }
        GameButton {
            objectName:"launchButton"; x:249;y:766;width:250;height:64;primary:true
            label:root.frame.status==="playing"?"Pauza":root.frame.status==="serve"?"Start piłki":root.frame.status==="paused"?"Wznów":root.frame.status==="cleared"?"Dalej":"Graj"
            onClicked:if(root.frame.status==="playing")root.toggle();else root.action()
        }
        GameButton {
            objectName:"rightButton"; x:508;y:766;width:224;height:64;label:"Prawo →"
            enabled:root.frame.status==="serve"||root.frame.status==="playing"
            holdDirection:1; onClicked:root.move(24)
            onHoldingChanged:root.direction=holding?1:root.direction===1?0:root.direction
        }
    }
}
