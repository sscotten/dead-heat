-- Keep historical labels so older clients can still submit results.
insert into stampede_private.catalog(kind,item) values
 ('threat','The Catfather'),
 ('threat','The HOA'),
 ('threat','The Tooth Fairy'),
 ('threat','The Influencer'),
 ('threat','The Exterminator'),
 ('threat','Lactose Intolerance'),
 ('ultimate','Stamping Press')
on conflict (kind,item) do nothing;
