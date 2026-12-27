-- Keep old vehicle names for existing saves and history.
insert into stampede_private.catalog(kind,item) values
 ('vehicle','Ice Cream Truck'),
 ('vehicle','Party Bus'),
 ('vehicle','Tank'),
 ('vehicle','Clown Car'),
 ('vehicle','Food Truck'),
 ('vehicle','Chariot'),
 ('vehicle','Cement Mixer')
on conflict (kind,item) do nothing;
