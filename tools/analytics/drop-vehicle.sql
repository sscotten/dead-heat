-- Preserve the catalog entries for previous builds.
insert into stampede_private.catalog(kind,item) values
 ('vehicle','Delivery Truck'),
 ('mod','Signal Booster'),
 ('mod','Imprint Tuner')
on conflict (kind,item) do nothing;
