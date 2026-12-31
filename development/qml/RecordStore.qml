import QtQuick 2.0
import QtQuick.LocalStorage 2.0 as SQL
// Optional storage. The view falls back to in-memory records if the module is absent.
Item {
    function database() { return SQL.LocalStorage.openDatabaseSync("ArkanoidProgress","1.0","Arkanoid progress",10000) }
    function load() {
        var result={best:0,unlocked:1};
        database().transaction(function(tx){
            tx.executeSql("CREATE TABLE IF NOT EXISTS progress (id INTEGER PRIMARY KEY, best INTEGER, unlocked INTEGER)");
            var rows=tx.executeSql("SELECT best, unlocked FROM progress WHERE id=1").rows;
            if(rows.length){result.best=rows.item(0).best;result.unlocked=rows.item(0).unlocked;}
        });
        return result;
    }
    function save(best,unlocked) {
        database().transaction(function(tx){
            tx.executeSql("CREATE TABLE IF NOT EXISTS progress (id INTEGER PRIMARY KEY, best INTEGER, unlocked INTEGER)");
            tx.executeSql("INSERT OR REPLACE INTO progress (id,best,unlocked) VALUES (1,?,?)",[best,unlocked]);
        });
    }
}
