-- Apply as project owner in a dedicated Free project. Only the counter RPC is public.
begin;
create schema if not exists stampede_private;
revoke all on schema stampede_private from public, anon, authenticated;
create table if not exists stampede_private.receipts (
 id uuid primary key, received date not null default (now() at time zone 'UTC')::date
);
create index if not exists report_age on stampede_private.receipts(received);
create table if not exists stampede_private.daily (
 day date not null, release text not null, level int not null, metric text not null, item text not null,
 total bigint not null, primary key(day,release,level,metric,item)
);
create table if not exists stampede_private.catalog (
 kind text not null,item text not null,primary key(kind,item)
);
alter table stampede_private.daily enable row level security;
alter table stampede_private.receipts enable row level security;
alter table stampede_private.catalog enable row level security;
revoke all on all tables in schema stampede_private from public,anon,authenticated;
insert into stampede_private.catalog(kind,item) select key,jsonb_array_elements_text(value)
from jsonb_each($catalog${
 "vehicle": [
  "School Bus",
  "Race Car",
  "Safari Jeep",
  "Armored Truck",
  "Fire Truck",
  "Taxi",
  "Ambulance",
  "Delivery Truck",
  "Garbage Truck",
  "Tow Truck",
  "Police Car",
  "Motorcycle",
  "Semi Truck",
  "Rocket Ship",
  "Santa’s Sleigh",
  "Limousine",
  "Monster Truck",
  "Ice Cream Truck",
  "Party Bus",
  "Tank",
  "Clown Car",
  "Food Truck",
  "Chariot",
  "Cement Mixer"
 ],
 "threat": [
  "Wildfire",
  "Rockslide",
  "Tornado",
  "Tidal Wave",
  "Blizzard",
  "Meteor Rain",
  "Eruption",
  "Supercell",
  "Megaflood",
  "Alien Invasion",
  "Black Hole",
  "AI Uprising",
  "Time Rift",
  "Solar Flare",
  "Moon Crash",
  "Evil Dictator",
  "Mad Scientist",
  "Pirate King",
  "Vampire Lord",
  "Evil Chef",
  "Florida Man",
  "Harambe's Revenge",
  "Kraken",
  "Sandworm",
  "Dragon",
  "Yeti",
  "Hydra",
  "Zombie Horde",
  "Windows Update",
  "Haunted Doll",
  "Grim Reaper",
  "Cursed Mummy",
  "Karen",
  "Dino Escape",
  "Killer Bees",
  "Serial Killer",
  "Clown Car",
  "Rat King",
  "Sky Sharks",
  "Acid Rain",
  "Mirror World",
  "Crypto Crash",
  "Hungry Forest",
  "Mutant Pizza",
  "Late Stage Capitalism",
  "Clogger",
  "Obesity",
  "The Catfather",
  "The HOA",
  "The Tooth Fairy",
  "The Influencer",
  "The Exterminator",
  "Lactose Intolerance",
  "Mothership",
  "Time Eater",
  "Doppelbus",
  "Prism King",
  "Titan Rex",
  "Bass Kraken",
  "Gold Goblin",
  "Star Engine",
  "Doom Duck",
  "Night Sun",
  "Queen Swarm",
  "King Hydra",
  "Hellhound",
  "Lady Luck",
  "Overlord"
 ],
 "mod": [
  "Dashboard Cat",
  "Jump Starter",
  "Emergency Turbo",
  "Smoke Screen",
  "Radar Detector",
  "Reserve Tank",
  "Gullwing Doors",
  "Coilovers",
  "Fuzzy Dice",
  "Mud Flaps",
  "Twin Turbo",
  "Intercooler",
  "Fish Tank",
  "Bug Zapper",
  "Cattle Guard",
  "Claw Decals",
  "Subwoofer",
  "Rally Lights",
  "Factory Finish",
  "Spare Tire",
  "Blue Underglow",
  "Redline Gauge",
  "Pine Freshener",
  "Amber Beacon",
  "Color-Shifting Paint",
  "Racing Stripes",
  "Water Pump",
  "Rear Wing",
  "Oil Slick",
  "Outboard Motor",
  "Honeycomb Grille",
  "Tandem Axle",
  "Dual Exhaust",
  "Spark Plug",
  "Mini Pistons",
  "Pocket Rocket",
  "Lift Kit",
  "Hood Ornament",
  "Stick Shift",
  "Prism Wrap",
  "Safari Snorkel",
  "Hybrid Engine",
  "Nitrous Bottle",
  "Lucky Shifter",
  "Low Fuel Light",
  "Odometer",
  "Lockbox",
  "Toll Tag",
  "Coin Tray",
  "Performance Chip",
  "Scrap Magnet",
  "Cargo Trailer",
  "Bumper Stickers",
  "Trophy Rack",
  "Tracking Collar",
  "Novelty Horn",
  "Spray Gun",
  "Trickle Charger",
  "Weight Reduction",
  "Passenger Seat",
  "Timing Belt",
  "Premium Fuel",
  "Roof Rack",
  "Signal Booster",
  "Rearview Mirror",
  "Adaptive Transmission",
  "Elbow Room",
  "Cloning Van",
  "Test Drive",
  "Sidecar",
  "Rain Check",
  "Hazard Pay",
  "Two by Two",
  "Double Date",
  "Full Spectrum",
  "Family Tree",
  "Bookends",
  "Double Take",
  "Zebra Crossing",
  "Roll Call",
  "Starting Grid",
  "Even Keel",
  "Oddball",
  "Lucky Numbers",
  "Growth Spurt",
  "Downhill",
  "Middle Child",
  "Big Shoes",
  "Honorary Giant",
  "Perfect Ten",
  "Smallest Passenger",
  "Reserved Parking",
  "Backseat Driver",
  "Sleeping Giant",
  "Double Shift",
  "Ticket Stub",
  "Trade Secret",
  "Return Ticket",
  "Fuel Cell",
  "Last Resort",
  "Clean Driving",
  "Baby Steps",
  "Renovation",
  "Star Chart",
  "Matchmaker",
  "Creature Comforts",
  "Trailblazer",
  "Lucky Break",
  "Farewell Gift",
  "Scavenger",
  "Custom Fit",
  "Heavy Hauler",
  "Unboxing",
  "Detail Kit",
  "Line of Credit",
  "Nest Builder",
  "Polishing Cloth",
  "Precious Cargo",
  "Big Game Hunter",
  "Pay Raise",
  "Toll Booth",
  "Wanted Poster",
  "Mileage Club",
  "Clearance Sale",
  "Goodie Bag",
  "Stargazer",
  "Carbon Copy",
  "On the House",
  "Field Research",
  "Adoption Papers",
  "Golden Touch",
  "Merit Badge",
  "Imprint Tuner",
  "Collector’s Edition",
  "Recycle Bin",
  "Packed In",
  "Bargain Bin",
  "Plus One",
  "Hitching Post",
  "Double Vision",
  "Time Capsule",
  "Scrap Yard",
  "Bonfire",
  "Loaded Dice",
  "Spare Parts",
  "Mystery Fuel",
  "Ice Pack",
  "Firecracker",
  "Stunt Driver",
  "No Brakes",
  "Leaky Tank",
  "Express Lane",
  "Last Stand",
  "Double Coupon",
  "Baton Pass",
  "Pit Stop Picnic",
  "Snowplow",
  "Airbag",
  "Jump Start",
  "Tailgater",
  "Overdrive Relay",
  "Nine Lives"
 ],
 "ultimate": [
  "Nitro",
  "Dust Cloud",
  "Rally",
  "Overdrive",
  "Echo Bell",
  "Sandstorm",
  "Time Stop",
  "Stamping Press",
  "Supernova",
  "Echo Storm",
  "Howl",
  "Recall",
  "Second Wind",
  "Hot Swap",
  "Fresh Start",
  "Scout Ahead",
  "Hitchhiker",
  "Paint Bucket",
  "Family Reunion",
  "Doppelgänger",
  "Missing Link",
  "Time Machine",
  "Encore",
  "All In",
  "Sacrifice",
  "Overload",
  "Emergency Exit",
  "U-Turn",
  "Hijack",
  "Rising Star"
 ],
 "lesson": [
  "Hand 0",
  "Hand 1",
  "Hand 2",
  "Hand 3",
  "Hand 4",
  "Hand 5",
  "Hand 6",
  "Hand 7",
  "Hand 8",
  "Hand 9",
  "Hand 10",
  "Hand 11",
  "Hand 12",
  "Hand 13"
 ]
}$catalog$::jsonb)
on conflict do nothing;
create or replace function public.stampede_submit(batch_id uuid,build text,payload jsonb)
returns void language plpgsql security definer set search_path='' as $fn$
declare
 today date:=(now() at time zone 'UTC')::date;
 rowdata jsonb;
 kindname text;
 eventname text;
 label text;
 difficulty int;
 amount int;
begin
 if batch_id is null or build is null or build !~ '^[0-9a-f]{16}$' or payload is null
   or jsonb_typeof(payload)<>'array' or octet_length(payload::text)>12288 then
   raise exception 'Invalid batch' using errcode='22023';
 end if;
 if jsonb_array_length(payload) not between 1 and 64 then
   raise exception 'Invalid batch length' using errcode='22023';
 end if;
 insert into stampede_private.receipts(id) values(batch_id) on conflict do nothing;
 if not found then return; end if;
 -- Bound daily uploads on the free project. Failed validation rolls back the receipt.
 if (select count(*) from stampede_private.receipts where received=today)>12000 then
   raise exception 'Daily report limit reached' using errcode='P0001';
 end if;
 for rowdata in select value from jsonb_array_elements(payload) order by value->>2,value->>0,value->>1 loop
   if jsonb_typeof(rowdata)<>'array' or jsonb_array_length(rowdata)<>4
    or jsonb_typeof(rowdata->0)<>'string' or jsonb_typeof(rowdata->1)<>'string'
    or jsonb_typeof(rowdata->2)<>'number' or jsonb_typeof(rowdata->3)<>'number'
    or rowdata->>2 !~ '^[0-9]{1,3}$' or rowdata->>3 !~ '^[0-9]{1,7}$' then
     raise exception 'Invalid counter' using errcode='22023';
   end if;
   eventname:=rowdata->>0;label:=rowdata->>1;difficulty:=(rowdata->>2)::int;amount:=(rowdata->>3)::int;
   kindname:=case
    when eventname in ('reach','skip','complete','begin') then 'lesson'
    when eventname in ('start','Safe','Caught','Retired','hands','bench','cash','retry') then 'vehicle'
    when eventname in ('shown','bought','sold') then 'mod'
    when eventname in ('equipped','activated') then 'ultimate'
    when eventname in ('escaped','caught','boss','onehand') then 'threat'
   end;
   if kindname is null or amount not between 1 and (case when eventname='cash' then 1000000 else 500 end)
     or difficulty not between 0 and 100 or (difficulty=0)<>(kindname='lesson')
     or not exists(select 1 from stampede_private.catalog c where c.kind=kindname and c.item=label) then
    raise exception 'Unknown counter' using errcode='22023';
   end if;
   insert into stampede_private.daily as d values(today,build,difficulty,eventname,label,amount)
   on conflict(day,release,level,metric,item) do update set total=d.total+excluded.total;
 end loop;
 if random()<0.01 then
  delete from stampede_private.receipts where received<today-8;
  delete from stampede_private.daily where day<today-365;
 end if;
end $fn$;
revoke all on function public.stampede_submit(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.stampede_submit(uuid,text,jsonb) to anon;
commit;
-- For a private dashboard export use the SQL editor as project owner:
-- select day,release,level,metric,item,total from stampede_private.daily order by day desc;