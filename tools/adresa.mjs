// Одинаковые адреса у автора места и кнопки «Поделиться местом».
// Идентификаторы входов глобальные. Нельзя занять чужой или сдвинуть
// главный вход, иначе старая ссылка приведёт человека не в ту сцену.
import {PLACES} from '../game/js/places.js';
import {entrances,placeLink} from '../game/js/share.js';

export function placeAddresses(card,others=[]){
 const first=card.go?.[0]?.[0];
 if(!/^[a-z0-9][a-z0-9-]{1,31}$/.test(card.id)||first!==card.id)
  throw Error('Первый вход должен совпадать с именем папки места');
 const taken=new Set([...PLACES,...others].flatMap(p=>[p.id,...entrances(p).map(q=>q[0])]));
 return card.go.map(([id,label])=>{
  if(!/^[a-z0-9-]{2,40}$/.test(id)||!label?.trim())throw Error('Для каждого входа нужны id и название');
  if(taken.has(id)||Object.hasOwn(Object.prototype,id))throw Error('Этот id места или входа уже занят: '+id);
  taken.add(id);
  return [label,placeLink('https://openburg.city/',card,id)]
 })
}
