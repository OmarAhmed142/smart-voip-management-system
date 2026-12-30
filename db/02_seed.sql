USE smart_voip;
INSERT IGNORE INTO Users (user_id, username, password_hash, role) VALUES
(1,'ahmed.admin','ca4cd78d6bbc1295d3758a353bb22d63:0f51b5a43d49c2891b2a9ea1d6c1268679d98cd991afb390c85f1e9043eeaa934862113e5ded9593ebf97c46d65e4c26d4932cde56c837b2bcbc491f2d5fa00a','Administrator'),
(2,'sara.network','c36140e0041f853a643d7e78a7385e27:b006191a9afc2db32a340926233e1b9265995c5d2fddbddb4e3e52ce9a11a47bcd71e82d6eb1e6c1f125b97b0b27d7aa44b40b6c7040419501e962e0b38ff1ee','Network Administrator'),
(3,'omar.support','d3f67222231b511d8a61d61ea59a76fb:d7147df21ac44510128ee59ea367fe07a6f0ba0563c47ae87d25c492297e436f29238a4edd5d8c9b34467f27357d68fe8600d79e475c7c3d1c7501f8b25a0410','Support Agent'),
(4,'mona.admin','e34106a066e45eb2980529f3348e972d:ca3ae2467bfb3581ecdc0a355498fc389ad1d7dddc20caf338029704b773719fc3d5f5a677b9c5e22392b3517cf5b03a94506b8302f4732bb6a1747beaa29812','Administrator'),
(5,'khaled.net','85442c150b5462b0175a41ffc469cae7:087a0713a8a217a5106a6c75d4a373f01911817b620b8df543904976a158e399e4865b550c01dd953e52d21577ce8537e1b950e120c2ca7954d5fcf88fd608b4','Network Administrator'),
(6,'nour.support','92de8323fca6c9f364a0af05e2756ee2:0254462061d8bcc012d6aab79f24a3ba19f4ec3cb5362378585f86d875daca4796d2dbb5a75eff8b8c266502fcde17e8e0b97fd3464e71c0fc9bb4aa78395f14','Support Agent'),
(7,'youssef.admin','e64699b9c6aa5a483dbb3b2794a8ce94:d7e3113d4a826977a6e073baa608f7bc16d0cc9a25dace601073c7cdf9508fae6a1cd532fbae10ae48c52006769ceae8126cf5c273ad43d8e06af9af93646647','Administrator'),
(8,'hany.network','babc7dc5152b427e4a5d5b49be9c2308:cb135d27d01b8dc2cb4c2766d61c9def1ef814dc998631bf99ac1024c1d078aba2e6c569a7a0c5a3bfb0554a5dfed5d64ca956c4b0613bef5d47ed7faf269ced','Network Administrator'),
(9,'laila.support','dfa00129c51cb1c4fe42dc44d1546d84:652a023c1a23e9c381cc670b417f931ef393408297b4924071fc47f0abc60d841cdb4bacf4e4cbb6e345b7298eac1272d6452cfe0e74ae743c32ee58683653d1','Support Agent'),
(10,'karim.admin','14e3231e9a783f29e1d4568988de325a:bc6097be96864d325f13041fa3f1fe69eedc2f498f41c740cc6a3d3175d8ff262ff8c2ad44fa4849c1274fc00955150894b4b5692baa23bcba4f3bee5e92d1a6','Administrator');
INSERT IGNORE INTO Customers (customer_id, name, type, contact_info) VALUES
(1,'Four Seasons Hotel Cairo','Hotel','info@fourseasons.com - 0227917000'),
(2,'KFC Egypt','Restaurant','info@kfc.com.eg - 19019'),
(3,'Vodafone Egypt','Company','contact@vodafone.com.eg - 16888'),
(4,'Hilton Cairo Zamalek','Hotel','info@hilton.com - 0227370055'),
(5,'McDonald''s Egypt','Restaurant','info@mcdonalds.eg - 19991'),
(6,'Orange Egypt','Company','contact@orange.com.eg - 110'),
(7,'Marriott Mena House','Hotel','info@marriott.com - 0233773222'),
(8,'Pizza Hut Egypt','Restaurant','info@pizzahut.com.eg - 19000'),
(9,'CIB Bank','Company','contact@cibeg.com - 19666'),
(10,'Steigenberger Hotel','Hotel','info@steigenberger.com - 0225750777');

INSERT IGNORE INTO Branches (branch_id, customer_id, name, address) VALUES
(1,1,'Four Seasons - Garden City','Cairo, Garden City'),
(2,1,'Four Seasons - First Residence','Giza, Dokki'),
(3,2,'KFC - Nasr City','Cairo, Nasr City'),
(4,3,'Vodafone - Smart Village','Giza, Smart Village'),
(5,4,'Hilton - Zamalek','Cairo, Zamalek'),
(6,5,'McDonald''s - Heliopolis','Cairo, Heliopolis'),
(7,6,'Orange - New Cairo','Cairo, New Cairo'),
(8,7,'Marriott - Giza','Giza, Pyramids Road'),
(9,8,'Pizza Hut - Maadi','Cairo, Maadi'),
(10,9,'CIB - Downtown','Cairo, Downtown'),
(11,10,'Steigenberger - Tahrir','Cairo, Tahrir'),
(12,2,'KFC - Alexandria','Alexandria, Corniche');

INSERT IGNORE INTO Employees (employee_id, branch_id, name, job_title) VALUES
(1,1,'Ahmed Ali','Receptionist'),(2,1,'Sara Mohamed','Front Desk'),
(3,3,'Omar Hassan','Cashier'),(4,4,'Mona Khaled','IT Support'),
(5,2,'Khaled Samy','Receptionist'),(6,5,'Nour Adel','Front Desk'),
(7,6,'Youssef Nabil','Cashier'),(8,7,'Hany Mostafa','IT Support'),
(9,8,'Laila Ibrahim','Receptionist'),(10,9,'Karim Adel','Waiter'),
(11,10,'Dina Samir','Manager'),(12,4,'Tarek Aziz','Support');

INSERT IGNORE INTO Extensions (extension_id, employee_id, extension_number) VALUES
(1,1,'101'),(2,2,'102'),(3,3,'201'),(4,4,'301'),(5,5,'103'),(6,6,'104'),
(7,7,'202'),(8,8,'302'),(9,9,'105'),(10,10,'203'),(11,11,'204'),(12,12,'303');

INSERT IGNORE INTO Devices (device_id, branch_id, extension_id, name, status) VALUES
(1,1,1,'Avaya IP Phone - Reception','Online'),
(2,1,2,'Avaya IP Phone - Front Desk','Online'),
(3,3,3,'Avaya IP Phone - Cashier','Warning'),
(4,4,4,'Avaya IP Phone - IT Office','Offline'),
(5,2,5,'Avaya IP Phone - Reception','Online'),
(6,5,6,'Avaya IP Phone - Front Desk','Online'),
(7,6,7,'Avaya IP Phone - Cashier','Warning'),
(8,7,8,'Avaya IP Phone - IT Office','Online'),
(9,8,9,'Avaya IP Phone - Reception','Offline'),
(10,9,10,'Avaya IP Phone - Kitchen','Online'),
(11,10,11,'Avaya IP Phone - Manager Office','Online'),
(12,4,12,'Avaya IP Phone - Support Desk','Warning');

INSERT IGNORE INTO Tickets (ticket_id, branch_id, device_id, assigned_to, description, priority, status) VALUES
(1,1,1,3,'Phone not ringing on incoming calls','High','Open'),
(2,3,3,3,'Voice quality is poor during calls','Medium','In Progress'),
(3,4,4,6,'Device is offline, no dial tone','High','Resolved'),
(4,1,NULL,NULL,'New branch needs a phone installed','Low','Open'),
(5,2,5,9,'Extension number is wrong','Medium','Open'),
(6,6,7,3,'Phone screen is not working','High','In Progress'),
(7,8,9,6,'Device keeps disconnecting','High','Open'),
(8,5,6,3,'Cannot transfer calls','Medium','Resolved'),
(9,9,10,9,'Echo during calls','Low','Closed'),
(10,10,11,6,'New employee needs extension','Low','Open');

INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by) SELECT 1,NULL,'Open',3 WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=1 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by) SELECT 2,'Open','In Progress',3 WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=2 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by) SELECT 3,'In Progress','Resolved',6 WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=3 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by) SELECT 4,NULL,'Open',1 WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=4 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by) SELECT 5,NULL,'Open',9 WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=5 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by) SELECT 6,'Open','In Progress',3 WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=6 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by) SELECT 7,NULL,'Open',6 WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=7 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by) SELECT 8,'In Progress','Resolved',3 WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=8 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by) SELECT 9,'Resolved','Closed',9 WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=9 AND new_status='Closed');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by) SELECT 10,NULL,'Open',6 WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=10 AND new_status='Open');

INSERT IGNORE INTO AuditLog (log_id, user_id, username, action, created_at) VALUES
(1,1,'ahmed.admin','Added customer Four Seasons Hotel Cairo','2026-12-18 10:00:00'),
(2,2,'sara.network','Updated device 3 status to Warning','2026-12-18 11:30:00'),
(3,3,'omar.support','Created ticket 1','2026-12-18 12:15:00'),
(4,1,'ahmed.admin','Added branch Four Seasons - First Residence','2026-12-19 09:00:00'),
(5,2,'sara.network','Linked device 5 to extension 103','2026-12-19 10:20:00'),
(6,3,'omar.support','Updated ticket 2 to In Progress','2026-12-19 13:45:00');

-- ===== Enlarged sample data (upgrade) — INSERT IGNORE, safe to re-run =====
INSERT IGNORE INTO Users (user_id, username, password_hash, role) VALUES
(11,'fatma.admin','03cc9de14239174a608d8e48c543fb4b:5b66c8a9de02e1a38a696f7bcb3f242cd2a35e2228635a3de7c18c0a87f25beba8507b46edf18d9cc6e174b4326494d59d09d8b366cb34cdd99963d488ffdf54','Administrator'),
(12,'tarek.network','bae8aa98801568d7535eeca86f12d48a:9c8828b1c8b966fd471339eb6a57a9bfbbefe84605341bb6aa4dcf6914a1670397a084780329672d9e3cfd0b83d6cbe8712788a78888ddeb791f8dc2d24c3610','Network Administrator'),
(13,'salma.support','7889da0a974c53af083d0cc9bb0d6d7a:e063c5497678aaa79dfc1dc9c0ebbb057ed4ea560a23944c6bc8b0b19eaa4f17082736f68003eb59f6a9b58d62cd900440b3b8e34b42c9bd70d24d348f527c54','Support Agent'),
(14,'hossam.admin','2f416e73a8fb320490721b87d3a494a3:9d0b374d76a0dabc49c87d13f050f68272cd9b494c117c0814c5679e338d6facd2aadc90794a434ef21d9ad182c080b15fe3c60d9a842d78723b63817390744b','Administrator'),
(15,'dina.network','c4e5d1c6e6475624987d7d0547f7c8bd:6995f402a2c2c0eadc5555ac12c8c94daffb12298c24c7852c33c2609f6373f6ad23363a383b36b73c7d13e22f5e940d3d0ca06736405eb51a1a710dd1481b42','Network Administrator'),
(16,'mostafa.support','b2c5d1425d7636667eb58fd406bd3402:b5a3b27fbdb73a91ca2bc1cad237b22d524311151ab403a2ae4ccdb3791efe5d269d691277bc3bf2b3e20c5699cfae93e8bd4d8f100cf4e7a1b9d24c548c3374','Support Agent'),
(17,'rana.admin','28e36e089d6043c13c4e902e0f319288:d74683308575bfd7facd420345a85040279ca0f180f71636d343585afd50c88367809c1aeb36ec1024c74d7babcc260d65542b49353f4262e100ddd73baa5cc4','Administrator'),
(18,'adel.network','3dd9324b7f5efac7676f36572c5ae9ee:bd18fba6837546c8cf2ead78488929833c4d43608c122d6b7d7691a368b9280913331bb70114592ebd78ce6a7d2c627f0a578222965d5436b44ed4abacc75b49','Network Administrator'),
(19,'yara.support','289c603f3cc884d59a49af932f6e4e49:f11b75601e1dc37c8a55cd2d97f8781049ca23e1c2d62246103f7ff2af72fbf1dae6062392f9dc2c39c2607c7f26b1f4c88c154381f9990d61fcc613ea16f965','Support Agent'),
(20,'sherif.admin','3a4faee666706686346a81aaa97d557a:5c86bff4a0e8dff9ba21be8303bb79b2a143c2df897e5ed07766a2b1603726d7b14b15b6a9496c0e33702278c04d765bbafbe6cc73be4075f713aed9421bb1ae','Administrator'),
(21,'huda.network','602e9e617605636ede8f052eededc2c7:cfa442bf4f1f04fbf00ddd3903b716e0648714bf56d63cd459a0b387db6cabc6e59431b8b5ac604ec9c059b8bbe1d26f7486d3ea919550b3f312608520bd28c9','Network Administrator'),
(22,'amr.support','70b4608f762c3af718a38fbf2616e4a3:be56c82fe6b7c1a184a7ef7ab7f81768a6a2bbe4a01042b662afd091a490f916255a9fb4ed70b1248a48bfb0d419926034130b6afdc466285a936c189062fce4','Support Agent');
INSERT IGNORE INTO Customers (customer_id, name, type, contact_info) VALUES
(11,'Ramses Hilton Cairo','Hotel','info@ramseshiltoncairo.com.eg - 0221867825'),
(12,'Sofitel Cairo Nile El Gezirah','Hotel','info@sofitelcaironileel.com.eg - 0220419610'),
(13,'Fairmont Nile City','Hotel','info@fairmontnilecity.com.eg - 0224614226'),
(14,'InterContinental Citystars','Hotel','info@intercontinentalci.com.eg - 0224108603'),
(15,'Novotel Cairo Airport','Hotel','info@novotelcairoairpor.com.eg - 0223744854'),
(16,'Barcelo Cairo Pyramids','Hotel','info@barcelocairopyrami.com.eg - 0222341057'),
(17,'Le Meridien Cairo Airport','Hotel','info@lemeridiencairoair.com.eg - 0221719583'),
(18,'Dusit Thani LakeView','Hotel','info@dusitthanilakeview.com.eg - 0229149732'),
(19,'Buffalo Burger','Restaurant','info@buffaloburger.com.eg - 0221458591'),
(20,'Cook Door','Restaurant','info@cookdoor.com.eg - 0229906820'),
(21,'Moamen Restaurants','Restaurant','info@moamenrestaurants.com.eg - 0227078673'),
(22,'Chilis Egypt','Restaurant','info@chilisegypt.com.eg - 0220533224'),
(23,'TGI Fridays Egypt','Restaurant','info@tgifridaysegypt.com.eg - 0220499914'),
(24,'Spectra Restaurants','Restaurant','info@spectrarestaurants.com.eg - 0221571945'),
(25,'El Abd Patisserie','Restaurant','info@elabdpatisserie.com.eg - 0223668136'),
(26,'Arabiata Restaurants','Restaurant','info@arabiatarestaurant.com.eg - 0223903402'),
(27,'Etisalat Egypt','Company','info@etisalategypt.com.eg - 0228478454'),
(28,'WE Telecom Egypt','Company','info@wetelecomegypt.com.eg - 0220445199'),
(29,'Banque Misr','Company','info@banquemisr.com.eg - 0229416129'),
(30,'National Bank of Egypt','Company','info@nationalbankofegyp.com.eg - 0223335942'),
(31,'EFG Hermes','Company','info@efghermes.com.eg - 0229142600'),
(32,'Orascom Construction','Company','info@orascomconstructio.com.eg - 0227038374'),
(33,'EgyptAir','Company','info@egyptair.com.eg - 0223698379'),
(34,'Jumia Egypt','Company','info@jumiaegypt.com.eg - 0227536477');
INSERT IGNORE INTO Branches (branch_id, customer_id, name, address) VALUES
(13,11,'Ramses - Nasr City','Nasr City, Egypt'),
(14,12,'Sofitel - Heliopolis','Heliopolis, Egypt'),
(15,13,'Fairmont - Zamalek','Zamalek, Egypt'),
(16,14,'InterContinental - Maadi','Maadi, Egypt'),
(17,15,'Novotel - New Cairo','New Cairo, Egypt'),
(18,16,'Barcelo - 6th of October','6th of October, Egypt'),
(19,17,'Le - Dokki','Dokki, Egypt'),
(20,18,'Dusit - Mohandessin','Mohandessin, Egypt'),
(21,19,'Buffalo - Alexandria - Smouha','Alexandria - Smouha, Egypt'),
(22,20,'Cook - Giza - Haram','Giza - Haram, Egypt'),
(23,21,'Moamen - Smart Village','Smart Village, Egypt'),
(24,22,'Chilis - Sharm El Sheikh','Sharm El Sheikh, Egypt'),
(25,23,'TGI - Hurghada','Hurghada, Egypt'),
(26,24,'Spectra - Luxor','Luxor, Egypt'),
(27,25,'El - Aswan','Aswan, Egypt'),
(28,26,'Arabiata - Mansoura','Mansoura, Egypt'),
(29,27,'Etisalat - Tanta','Tanta, Egypt'),
(30,28,'WE - Ismailia','Ismailia, Egypt'),
(31,29,'Banque - Port Said','Port Said, Egypt'),
(32,30,'National - New Administrative Capital','New Administrative Capital, Egypt'),
(33,31,'EFG - Nasr City','Nasr City, Egypt'),
(34,32,'Orascom - Heliopolis','Heliopolis, Egypt'),
(35,33,'EgyptAir - Zamalek','Zamalek, Egypt'),
(36,34,'Jumia - Maadi','Maadi, Egypt'),
(37,1,'Branch - 6th of October 2','6th of October, Egypt'),
(38,2,'Branch - Alexandria - Smouha 3','Alexandria - Smouha, Egypt'),
(39,3,'Branch - Sharm El Sheikh 4','Sharm El Sheikh, Egypt'),
(40,4,'Branch - Aswan 5','Aswan, Egypt'),
(41,5,'Branch - Ismailia 6','Ismailia, Egypt'),
(42,6,'Branch - Nasr City 7','Nasr City, Egypt'),
(43,7,'Branch - Maadi 8','Maadi, Egypt'),
(44,8,'Branch - Dokki 9','Dokki, Egypt'),
(45,9,'Branch - Giza - Haram 10','Giza - Haram, Egypt'),
(46,10,'Branch - Hurghada 11','Hurghada, Egypt'),
(47,1,'Branch - Mansoura 12','Mansoura, Egypt'),
(48,2,'Branch - Port Said 13','Port Said, Egypt');
INSERT IGNORE INTO Employees (employee_id, branch_id, name, job_title) VALUES
(13,1,'Ahmed Hassan','Receptionist'),
(14,8,'Sara Adel','Front Desk'),
(15,15,'Omar Mansour','Cashier'),
(16,22,'Mona Fouad','IT Support'),
(17,29,'Khaled Samy','Manager'),
(18,36,'Nour Farouk','Waiter'),
(19,43,'Youssef Nasser','Operator'),
(20,2,'Hany Mohamed','Guest Relations'),
(21,9,'Laila Aziz','Call Center Agent'),
(22,16,'Karim Rashad','Supervisor'),
(23,23,'Dina Ali','Receptionist'),
(24,30,'Tarek Mostafa','Front Desk'),
(25,37,'Fatma Kamel','Cashier'),
(26,44,'Mostafa Ibrahim','IT Support'),
(27,3,'Salma Nabil','Manager'),
(28,10,'Adel Saleh','Waiter'),
(29,17,'Rana Hassan','Operator'),
(30,24,'Sherif Adel','Guest Relations'),
(31,31,'Huda Mansour','Call Center Agent'),
(32,38,'Amr Fouad','Supervisor'),
(33,45,'Yara Samy','Receptionist'),
(34,4,'Hossam Farouk','Front Desk'),
(35,11,'Mariam Nasser','Cashier'),
(36,18,'Ali Mohamed','IT Support'),
(37,25,'Ahmed Aziz','Manager'),
(38,32,'Sara Rashad','Waiter'),
(39,39,'Omar Ali','Operator'),
(40,46,'Mona Mostafa','Guest Relations'),
(41,5,'Khaled Kamel','Call Center Agent'),
(42,12,'Nour Ibrahim','Supervisor'),
(43,19,'Youssef Nabil','Receptionist'),
(44,26,'Hany Saleh','Front Desk'),
(45,33,'Laila Hassan','Cashier'),
(46,40,'Karim Adel','IT Support'),
(47,47,'Dina Mansour','Manager'),
(48,6,'Tarek Fouad','Waiter'),
(49,13,'Fatma Samy','Operator'),
(50,20,'Mostafa Farouk','Guest Relations'),
(51,27,'Salma Nasser','Call Center Agent'),
(52,34,'Adel Mohamed','Supervisor'),
(53,41,'Rana Aziz','Receptionist'),
(54,48,'Sherif Rashad','Front Desk'),
(55,7,'Huda Ali','Cashier'),
(56,14,'Amr Mostafa','IT Support'),
(57,21,'Yara Kamel','Manager'),
(58,28,'Hossam Ibrahim','Waiter'),
(59,35,'Mariam Nabil','Operator'),
(60,42,'Ali Saleh','Guest Relations');
INSERT IGNORE INTO Extensions (extension_id, employee_id, extension_number) VALUES
(13,13,'1101'),
(14,14,'1104'),
(15,15,'1107'),
(16,16,'1110'),
(17,17,'1113'),
(18,18,'1116'),
(19,19,'1119'),
(20,20,'1122'),
(21,21,'1125'),
(22,22,'1128'),
(23,23,'1131'),
(24,24,'1134'),
(25,25,'1137'),
(26,26,'1140'),
(27,27,'1143'),
(28,28,'1146'),
(29,29,'1149'),
(30,30,'1152'),
(31,31,'1155'),
(32,32,'1158'),
(33,33,'1161'),
(34,34,'1164'),
(35,35,'1167'),
(36,36,'1170'),
(37,37,'1173'),
(38,38,'1176'),
(39,39,'1179'),
(40,40,'1182'),
(41,41,'1185'),
(42,42,'1188'),
(43,43,'1191'),
(44,44,'1194'),
(45,45,'1197'),
(46,46,'1200'),
(47,47,'1203'),
(48,48,'1206'),
(49,49,'1209'),
(50,50,'1212'),
(51,51,'1215'),
(52,52,'1218'),
(53,53,'1221'),
(54,54,'1224'),
(55,55,'1227'),
(56,56,'1230'),
(57,57,'1233'),
(58,58,'1236'),
(59,59,'1239'),
(60,60,'1242');
INSERT IGNORE INTO Devices (device_id, branch_id, extension_id, name, status, last_maintenance_date, next_maintenance_date) VALUES
(13,2,1,'Avaya J179 IP Phone #13','Online',DATE_SUB(CURDATE(),INTERVAL 90 DAY),DATE_ADD(CURDATE(),INTERVAL -20 DAY)),
(14,1,12,'Avaya J159 IP Phone #14','Online',DATE_SUB(CURDATE(),INTERVAL 45 DAY),DATE_ADD(CURDATE(),INTERVAL 60 DAY)),
(15,23,23,'Avaya 9611G IP Phone #15','Online',DATE_SUB(CURDATE(),INTERVAL 120 DAY),DATE_ADD(CURDATE(),INTERVAL 14 DAY)),
(16,4,34,'Avaya J139 IP Phone #16','Online',DATE_SUB(CURDATE(),INTERVAL 45 DAY),DATE_ADD(CURDATE(),INTERVAL 7 DAY)),
(17,33,45,'Avaya 9608G IP Phone #17','Warning',DATE_SUB(CURDATE(),INTERVAL 120 DAY),DATE_ADD(CURDATE(),INTERVAL -5 DAY)),
(18,14,56,'Avaya Conference Phone B199 #18','Online',DATE_SUB(CURDATE(),INTERVAL 30 DAY),DATE_ADD(CURDATE(),INTERVAL 60 DAY)),
(19,8,7,'Avaya DECT Handset #19','Offline',DATE_SUB(CURDATE(),INTERVAL 30 DAY),DATE_ADD(CURDATE(),INTERVAL 30 DAY)),
(20,36,18,'Avaya IP Phone - Reception #20','Online',DATE_SUB(CURDATE(),INTERVAL 120 DAY),DATE_ADD(CURDATE(),INTERVAL 240 DAY)),
(21,17,29,'Avaya IP Phone - Office #21','Warning',DATE_SUB(CURDATE(),INTERVAL 90 DAY),DATE_ADD(CURDATE(),INTERVAL -20 DAY)),
(22,46,40,'Avaya J179 IP Phone #22','Online',DATE_SUB(CURDATE(),INTERVAL 270 DAY),DATE_ADD(CURDATE(),INTERVAL 150 DAY)),
(23,27,51,'Avaya J159 IP Phone #23','Online',DATE_SUB(CURDATE(),INTERVAL 30 DAY),DATE_ADD(CURDATE(),INTERVAL 60 DAY)),
(24,3,2,'Avaya 9611G IP Phone #24','Online',DATE_SUB(CURDATE(),INTERVAL 30 DAY),DATE_ADD(CURDATE(),INTERVAL 150 DAY)),
(25,1,13,'Avaya J139 IP Phone #25','Online',DATE_SUB(CURDATE(),INTERVAL 90 DAY),DATE_ADD(CURDATE(),INTERVAL 240 DAY)),
(26,30,24,'Avaya 9608G IP Phone #26','Online',DATE_SUB(CURDATE(),INTERVAL 120 DAY),DATE_ADD(CURDATE(),INTERVAL 240 DAY)),
(27,11,35,'Avaya Conference Phone B199 #27','Warning',DATE_SUB(CURDATE(),INTERVAL 60 DAY),DATE_ADD(CURDATE(),INTERVAL -5 DAY)),
(28,40,46,'Avaya DECT Handset #28','Online',DATE_SUB(CURDATE(),INTERVAL 15 DAY),DATE_ADD(CURDATE(),INTERVAL 7 DAY)),
(29,21,57,'Avaya IP Phone - Reception #29','Offline',DATE_SUB(CURDATE(),INTERVAL 90 DAY),DATE_ADD(CURDATE(),INTERVAL -5 DAY)),
(30,9,8,'Avaya IP Phone - Office #30','Online',DATE_SUB(CURDATE(),INTERVAL 60 DAY),DATE_ADD(CURDATE(),INTERVAL -5 DAY)),
(31,43,19,'Avaya J179 IP Phone #31','Warning',DATE_SUB(CURDATE(),INTERVAL 180 DAY),DATE_ADD(CURDATE(),INTERVAL 14 DAY)),
(32,24,30,'Avaya J159 IP Phone #32','Online',DATE_SUB(CURDATE(),INTERVAL 270 DAY),DATE_ADD(CURDATE(),INTERVAL 30 DAY)),
(33,5,41,'Avaya 9611G IP Phone #33','Online',DATE_SUB(CURDATE(),INTERVAL 45 DAY),DATE_ADD(CURDATE(),INTERVAL 30 DAY)),
(34,34,52,'Avaya J139 IP Phone #34','Online',DATE_SUB(CURDATE(),INTERVAL 120 DAY),DATE_ADD(CURDATE(),INTERVAL 7 DAY)),
(35,4,3,'Avaya 9608G IP Phone #35','Online',DATE_SUB(CURDATE(),INTERVAL 90 DAY),DATE_ADD(CURDATE(),INTERVAL -5 DAY)),
(36,8,14,'Avaya Conference Phone B199 #36','Online',DATE_SUB(CURDATE(),INTERVAL 45 DAY),DATE_ADD(CURDATE(),INTERVAL 150 DAY)),
(37,37,25,'Avaya DECT Handset #37','Warning',DATE_SUB(CURDATE(),INTERVAL 60 DAY),DATE_ADD(CURDATE(),INTERVAL 3 DAY)),
(38,18,36,'Avaya IP Phone - Reception #38','Online',DATE_SUB(CURDATE(),INTERVAL 270 DAY),DATE_ADD(CURDATE(),INTERVAL 60 DAY)),
(39,47,47,'Avaya IP Phone - Office #39','Offline',DATE_SUB(CURDATE(),INTERVAL 90 DAY),DATE_ADD(CURDATE(),INTERVAL 150 DAY)),
(40,28,58,'Avaya J179 IP Phone #40','Online',DATE_SUB(CURDATE(),INTERVAL 60 DAY),DATE_ADD(CURDATE(),INTERVAL 30 DAY)),
(41,10,9,'Avaya J159 IP Phone #41','Warning',DATE_SUB(CURDATE(),INTERVAL 15 DAY),DATE_ADD(CURDATE(),INTERVAL 7 DAY)),
(42,2,20,'Avaya 9611G IP Phone #42','Online',DATE_SUB(CURDATE(),INTERVAL 15 DAY),DATE_ADD(CURDATE(),INTERVAL 30 DAY)),
(43,31,31,'Avaya J139 IP Phone #43','Online',DATE_SUB(CURDATE(),INTERVAL 180 DAY),DATE_ADD(CURDATE(),INTERVAL 14 DAY)),
(44,12,42,'Avaya 9608G IP Phone #44','Online',DATE_SUB(CURDATE(),INTERVAL 30 DAY),DATE_ADD(CURDATE(),INTERVAL 7 DAY)),
(45,41,53,'Avaya Conference Phone B199 #45','Online',DATE_SUB(CURDATE(),INTERVAL 120 DAY),DATE_ADD(CURDATE(),INTERVAL 7 DAY)),
(46,5,4,'Avaya DECT Handset #46','Online',DATE_SUB(CURDATE(),INTERVAL 270 DAY),DATE_ADD(CURDATE(),INTERVAL 60 DAY)),
(47,15,15,'Avaya IP Phone - Reception #47','Warning',DATE_SUB(CURDATE(),INTERVAL 270 DAY),DATE_ADD(CURDATE(),INTERVAL 3 DAY)),
(48,44,26,'Avaya IP Phone - Office #48','Online',DATE_SUB(CURDATE(),INTERVAL 90 DAY),DATE_ADD(CURDATE(),INTERVAL 3 DAY)),
(49,25,37,'Avaya J179 IP Phone #49','Offline',DATE_SUB(CURDATE(),INTERVAL 60 DAY),DATE_ADD(CURDATE(),INTERVAL 150 DAY)),
(50,6,48,'Avaya J159 IP Phone #50','Online',DATE_SUB(CURDATE(),INTERVAL 340 DAY),DATE_ADD(CURDATE(),INTERVAL 14 DAY)),
(51,35,59,'Avaya 9611G IP Phone #51','Warning',DATE_SUB(CURDATE(),INTERVAL 180 DAY),DATE_ADD(CURDATE(),INTERVAL 240 DAY)),
(52,11,10,'Avaya J139 IP Phone #52','Online',DATE_SUB(CURDATE(),INTERVAL 180 DAY),DATE_ADD(CURDATE(),INTERVAL 30 DAY)),
(53,9,21,'Avaya 9608G IP Phone #53','Online',DATE_SUB(CURDATE(),INTERVAL 60 DAY),DATE_ADD(CURDATE(),INTERVAL 3 DAY)),
(54,38,32,'Avaya Conference Phone B199 #54','Online',DATE_SUB(CURDATE(),INTERVAL 340 DAY),DATE_ADD(CURDATE(),INTERVAL 90 DAY)),
(55,19,43,'Avaya DECT Handset #55','Online',DATE_SUB(CURDATE(),INTERVAL 30 DAY),DATE_ADD(CURDATE(),INTERVAL -20 DAY)),
(56,48,54,'Avaya IP Phone - Reception #56','Online',DATE_SUB(CURDATE(),INTERVAL 30 DAY),DATE_ADD(CURDATE(),INTERVAL 3 DAY)),
(57,6,5,'Avaya IP Phone - Office #57','Warning',DATE_SUB(CURDATE(),INTERVAL 45 DAY),DATE_ADD(CURDATE(),INTERVAL 60 DAY)),
(58,22,16,'Avaya J179 IP Phone #58','Online',DATE_SUB(CURDATE(),INTERVAL 30 DAY),DATE_ADD(CURDATE(),INTERVAL 60 DAY)),
(59,3,27,'Avaya J159 IP Phone #59','Offline',DATE_SUB(CURDATE(),INTERVAL 180 DAY),DATE_ADD(CURDATE(),INTERVAL 240 DAY)),
(60,32,38,'Avaya 9611G IP Phone #60','Online',DATE_SUB(CURDATE(),INTERVAL 270 DAY),DATE_ADD(CURDATE(),INTERVAL 150 DAY)),
(61,13,49,'Avaya J139 IP Phone #61','Warning',DATE_SUB(CURDATE(),INTERVAL 90 DAY),DATE_ADD(CURDATE(),INTERVAL 150 DAY)),
(62,42,60,'Avaya 9608G IP Phone #62','Online',DATE_SUB(CURDATE(),INTERVAL 15 DAY),DATE_ADD(CURDATE(),INTERVAL -5 DAY)),
(63,12,11,'Avaya Conference Phone B199 #63','Online',DATE_SUB(CURDATE(),INTERVAL 340 DAY),DATE_ADD(CURDATE(),INTERVAL 14 DAY)),
(64,16,22,'Avaya DECT Handset #64','Online',DATE_SUB(CURDATE(),INTERVAL 120 DAY),DATE_ADD(CURDATE(),INTERVAL -5 DAY)),
(65,45,33,'Avaya IP Phone - Reception #65','Online',DATE_SUB(CURDATE(),INTERVAL 90 DAY),DATE_ADD(CURDATE(),INTERVAL 60 DAY)),
(66,26,44,'Avaya IP Phone - Office #66','Online',DATE_SUB(CURDATE(),INTERVAL 45 DAY),DATE_ADD(CURDATE(),INTERVAL 90 DAY)),
(67,7,55,'Avaya J179 IP Phone #67','Warning',DATE_SUB(CURDATE(),INTERVAL 15 DAY),DATE_ADD(CURDATE(),INTERVAL 14 DAY)),
(68,7,6,'Avaya J159 IP Phone #68','Online',DATE_SUB(CURDATE(),INTERVAL 340 DAY),DATE_ADD(CURDATE(),INTERVAL 3 DAY)),
(69,29,17,'Avaya 9611G IP Phone #69','Offline',DATE_SUB(CURDATE(),INTERVAL 340 DAY),DATE_ADD(CURDATE(),INTERVAL -5 DAY)),
(70,10,28,'Avaya J139 IP Phone #70','Online',DATE_SUB(CURDATE(),INTERVAL 90 DAY),DATE_ADD(CURDATE(),INTERVAL 150 DAY)),
(71,39,39,'Avaya 9608G IP Phone #71','Warning',DATE_SUB(CURDATE(),INTERVAL 60 DAY),DATE_ADD(CURDATE(),INTERVAL 3 DAY)),
(72,20,50,'Avaya Conference Phone B199 #72','Online',DATE_SUB(CURDATE(),INTERVAL 120 DAY),DATE_ADD(CURDATE(),INTERVAL 3 DAY));
UPDATE Devices SET last_maintenance_date=DATE_SUB(CURDATE(),INTERVAL 90 DAY), next_maintenance_date=DATE_ADD(CURDATE(),INTERVAL 30 DAY) WHERE device_id<=12 AND next_maintenance_date IS NULL;
INSERT IGNORE INTO Tickets (ticket_id, branch_id, device_id, assigned_to, description, priority, status, created_at, updated_at, first_response_due, resolution_due, first_response_at, resolved_at) VALUES
(11,1,1,3,'Phone not ringing on incoming calls','High','Open',DATE_SUB(NOW(),INTERVAL 2 HOUR),DATE_SUB(NOW(),INTERVAL 2 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 4 HOUR),NULL,NULL),
(12,2,8,6,'Voice quality is poor during calls','Medium','In Progress',DATE_SUB(NOW(),INTERVAL 5 HOUR),DATE_SUB(NOW(),INTERVAL 5 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 2 HOUR),NULL),
(13,23,15,9,'Device is offline, no dial tone','Low','Resolved',DATE_SUB(NOW(),INTERVAL 9 HOUR),DATE_SUB(NOW(),INTERVAL 9 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 72 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 12 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 36 HOUR)),
(14,46,22,13,'Echo during calls','Medium','Closed',DATE_SUB(NOW(),INTERVAL 20 HOUR),DATE_SUB(NOW(),INTERVAL 20 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 2 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 12 HOUR)),
(15,21,NULL,16,'Cannot transfer calls','High','Open',DATE_SUB(NOW(),INTERVAL 30 HOUR),DATE_SUB(NOW(),INTERVAL 30 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 4 HOUR),NULL,NULL),
(16,8,36,19,'Extension number is wrong','Low','In Progress',DATE_SUB(NOW(),INTERVAL 50 HOUR),DATE_SUB(NOW(),INTERVAL 50 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 72 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 12 HOUR),NULL),
(17,31,43,22,'Phone screen is not working','High','Resolved',DATE_SUB(NOW(),INTERVAL 80 HOUR),DATE_SUB(NOW(),INTERVAL 80 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 2 HOUR)),
(18,6,50,3,'Device keeps disconnecting','Medium','Open',DATE_SUB(NOW(),INTERVAL 120 HOUR),DATE_SUB(NOW(),INTERVAL 120 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 24 HOUR),NULL,NULL),
(19,6,57,6,'Headset audio is very low','Low','Open',DATE_SUB(NOW(),INTERVAL 200 HOUR),DATE_SUB(NOW(),INTERVAL 200 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 72 HOUR),NULL,NULL),
(20,16,64,9,'Call drops after two minutes','Medium','In Progress',DATE_SUB(NOW(),INTERVAL 400 HOUR),DATE_SUB(NOW(),INTERVAL 400 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 2 HOUR),NULL),
(21,39,71,13,'Voicemail light stays on','High','Resolved',DATE_SUB(NOW(),INTERVAL 2 HOUR),DATE_SUB(NOW(),INTERVAL 2 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 2 HOUR)),
(22,12,6,16,'New employee needs extension','Low','Closed',DATE_SUB(NOW(),INTERVAL 5 HOUR),DATE_SUB(NOW(),INTERVAL 5 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 72 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 12 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 36 HOUR)),
(23,2,13,19,'Reception phone rebooting randomly','High','Open',DATE_SUB(NOW(),INTERVAL 9 HOUR),DATE_SUB(NOW(),INTERVAL 9 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 4 HOUR),NULL,NULL),
(24,36,NULL,22,'Conference phone microphone not working','Medium','In Progress',DATE_SUB(NOW(),INTERVAL 20 HOUR),DATE_SUB(NOW(),INTERVAL 20 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 2 HOUR),NULL),
(25,11,27,3,'Caller ID not showing','Low','Resolved',DATE_SUB(NOW(),INTERVAL 30 HOUR),DATE_SUB(NOW(),INTERVAL 30 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 72 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 12 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 36 HOUR)),
(26,34,34,6,'Busy tone on internal calls','Medium','Open',DATE_SUB(NOW(),INTERVAL 50 HOUR),DATE_SUB(NOW(),INTERVAL 50 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 24 HOUR),NULL,NULL),
(27,10,41,9,'Phone firmware update needed','High','Open',DATE_SUB(NOW(),INTERVAL 80 HOUR),DATE_SUB(NOW(),INTERVAL 80 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 4 HOUR),NULL,NULL),
(28,44,48,13,'Network cable damaged at desk','Low','In Progress',DATE_SUB(NOW(),INTERVAL 120 HOUR),DATE_SUB(NOW(),INTERVAL 120 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 72 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 12 HOUR),NULL),
(29,19,55,16,'One-way audio on external calls','High','Resolved',DATE_SUB(NOW(),INTERVAL 200 HOUR),DATE_SUB(NOW(),INTERVAL 200 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 2 HOUR)),
(30,42,62,19,'Ring group not reaching night desk','Medium','Closed',DATE_SUB(NOW(),INTERVAL 400 HOUR),DATE_SUB(NOW(),INTERVAL 400 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 2 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 12 HOUR)),
(31,29,69,22,'Phone not ringing on incoming calls','Low','Open',DATE_SUB(NOW(),INTERVAL 2 HOUR),DATE_SUB(NOW(),INTERVAL 2 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 72 HOUR),NULL,NULL),
(32,10,4,3,'Voice quality is poor during calls','Medium','In Progress',DATE_SUB(NOW(),INTERVAL 5 HOUR),DATE_SUB(NOW(),INTERVAL 5 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 2 HOUR),NULL),
(33,11,NULL,6,'Device is offline, no dial tone','High','Resolved',DATE_SUB(NOW(),INTERVAL 9 HOUR),DATE_SUB(NOW(),INTERVAL 9 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 2 HOUR)),
(34,14,18,9,'Echo during calls','Low','Open',DATE_SUB(NOW(),INTERVAL 20 HOUR),DATE_SUB(NOW(),INTERVAL 20 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 72 HOUR),NULL,NULL),
(35,1,25,13,'Cannot transfer calls','High','Open',DATE_SUB(NOW(),INTERVAL 30 HOUR),DATE_SUB(NOW(),INTERVAL 30 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 4 HOUR),NULL,NULL),
(36,24,32,16,'Extension number is wrong','Medium','In Progress',DATE_SUB(NOW(),INTERVAL 50 HOUR),DATE_SUB(NOW(),INTERVAL 50 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 2 HOUR),NULL),
(37,47,39,19,'Phone screen is not working','Low','Resolved',DATE_SUB(NOW(),INTERVAL 80 HOUR),DATE_SUB(NOW(),INTERVAL 80 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 72 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 12 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 36 HOUR)),
(38,5,46,22,'Device keeps disconnecting','Medium','Closed',DATE_SUB(NOW(),INTERVAL 120 HOUR),DATE_SUB(NOW(),INTERVAL 120 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 2 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 12 HOUR)),
(39,9,53,3,'Headset audio is very low','High','Open',DATE_SUB(NOW(),INTERVAL 200 HOUR),DATE_SUB(NOW(),INTERVAL 200 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 4 HOUR),NULL,NULL),
(40,32,60,6,'Call drops after two minutes','Low','In Progress',DATE_SUB(NOW(),INTERVAL 400 HOUR),DATE_SUB(NOW(),INTERVAL 400 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 72 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 12 HOUR),NULL),
(41,7,67,9,'Voicemail light stays on','High','Resolved',DATE_SUB(NOW(),INTERVAL 2 HOUR),DATE_SUB(NOW(),INTERVAL 2 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 2 HOUR)),
(42,8,NULL,13,'New employee needs extension','Medium','Open',DATE_SUB(NOW(),INTERVAL 5 HOUR),DATE_SUB(NOW(),INTERVAL 5 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 24 HOUR),NULL,NULL),
(43,9,9,16,'Reception phone rebooting randomly','Low','Open',DATE_SUB(NOW(),INTERVAL 9 HOUR),DATE_SUB(NOW(),INTERVAL 9 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 72 HOUR),NULL,NULL),
(44,4,16,19,'Conference phone microphone not working','Medium','In Progress',DATE_SUB(NOW(),INTERVAL 20 HOUR),DATE_SUB(NOW(),INTERVAL 20 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 2 HOUR),NULL),
(45,27,23,22,'Caller ID not showing','High','Resolved',DATE_SUB(NOW(),INTERVAL 30 HOUR),DATE_SUB(NOW(),INTERVAL 30 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 2 HOUR)),
(46,9,30,3,'Busy tone on internal calls','Low','Closed',DATE_SUB(NOW(),INTERVAL 50 HOUR),DATE_SUB(NOW(),INTERVAL 50 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 72 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 12 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 36 HOUR)),
(47,37,37,6,'Phone firmware update needed','High','Open',DATE_SUB(NOW(),INTERVAL 80 HOUR),DATE_SUB(NOW(),INTERVAL 80 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 4 HOUR),NULL,NULL),
(48,12,44,9,'Network cable damaged at desk','Medium','In Progress',DATE_SUB(NOW(),INTERVAL 120 HOUR),DATE_SUB(NOW(),INTERVAL 120 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 2 HOUR),NULL),
(49,35,51,13,'One-way audio on external calls','Low','Resolved',DATE_SUB(NOW(),INTERVAL 200 HOUR),DATE_SUB(NOW(),INTERVAL 200 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 72 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 12 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 36 HOUR)),
(50,22,58,16,'Ring group not reaching night desk','Medium','Open',DATE_SUB(NOW(),INTERVAL 400 HOUR),DATE_SUB(NOW(),INTERVAL 400 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 24 HOUR),NULL,NULL),
(51,45,NULL,19,'Phone not ringing on incoming calls','High','Open',DATE_SUB(NOW(),INTERVAL 2 HOUR),DATE_SUB(NOW(),INTERVAL 2 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 4 HOUR),NULL,NULL),
(52,20,72,22,'Voice quality is poor during calls','Low','In Progress',DATE_SUB(NOW(),INTERVAL 5 HOUR),DATE_SUB(NOW(),INTERVAL 5 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 72 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 12 HOUR),NULL),
(53,7,7,3,'Device is offline, no dial tone','High','Resolved',DATE_SUB(NOW(),INTERVAL 9 HOUR),DATE_SUB(NOW(),INTERVAL 9 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 2 HOUR)),
(54,1,14,6,'Echo during calls','Medium','Closed',DATE_SUB(NOW(),INTERVAL 20 HOUR),DATE_SUB(NOW(),INTERVAL 20 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 2 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 12 HOUR)),
(55,17,21,9,'Cannot transfer calls','Low','Open',DATE_SUB(NOW(),INTERVAL 30 HOUR),DATE_SUB(NOW(),INTERVAL 30 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 72 HOUR),NULL,NULL),
(56,40,28,13,'Extension number is wrong','Medium','In Progress',DATE_SUB(NOW(),INTERVAL 50 HOUR),DATE_SUB(NOW(),INTERVAL 50 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 2 HOUR),NULL),
(57,4,35,16,'Phone screen is not working','High','Resolved',DATE_SUB(NOW(),INTERVAL 80 HOUR),DATE_SUB(NOW(),INTERVAL 80 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 2 HOUR)),
(58,2,42,19,'Device keeps disconnecting','Low','Open',DATE_SUB(NOW(),INTERVAL 120 HOUR),DATE_SUB(NOW(),INTERVAL 120 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 72 HOUR),NULL,NULL),
(59,25,49,22,'Headset audio is very low','High','Open',DATE_SUB(NOW(),INTERVAL 200 HOUR),DATE_SUB(NOW(),INTERVAL 200 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 4 HOUR),NULL,NULL),
(60,48,NULL,3,'Call drops after two minutes','Medium','In Progress',DATE_SUB(NOW(),INTERVAL 400 HOUR),DATE_SUB(NOW(),INTERVAL 400 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 2 HOUR),NULL),
(61,12,63,6,'Voicemail light stays on','Low','Resolved',DATE_SUB(NOW(),INTERVAL 2 HOUR),DATE_SUB(NOW(),INTERVAL 2 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 72 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 12 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 36 HOUR)),
(62,10,70,9,'New employee needs extension','Medium','Closed',DATE_SUB(NOW(),INTERVAL 5 HOUR),DATE_SUB(NOW(),INTERVAL 5 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 2 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 12 HOUR)),
(63,5,5,13,'Reception phone rebooting randomly','High','Open',DATE_SUB(NOW(),INTERVAL 9 HOUR),DATE_SUB(NOW(),INTERVAL 9 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 4 HOUR),NULL,NULL),
(64,6,12,16,'Conference phone microphone not working','Low','In Progress',DATE_SUB(NOW(),INTERVAL 20 HOUR),DATE_SUB(NOW(),INTERVAL 20 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 72 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 12 HOUR),NULL),
(65,8,19,19,'Caller ID not showing','High','Resolved',DATE_SUB(NOW(),INTERVAL 30 HOUR),DATE_SUB(NOW(),INTERVAL 30 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 2 HOUR)),
(66,30,26,22,'Busy tone on internal calls','Medium','Open',DATE_SUB(NOW(),INTERVAL 50 HOUR),DATE_SUB(NOW(),INTERVAL 50 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 24 HOUR),NULL,NULL),
(67,5,33,3,'Phone firmware update needed','Low','Open',DATE_SUB(NOW(),INTERVAL 80 HOUR),DATE_SUB(NOW(),INTERVAL 80 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 72 HOUR),NULL,NULL),
(68,28,40,6,'Network cable damaged at desk','Medium','In Progress',DATE_SUB(NOW(),INTERVAL 120 HOUR),DATE_SUB(NOW(),INTERVAL 120 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 2 HOUR),NULL),
(69,15,NULL,9,'One-way audio on external calls','High','Resolved',DATE_SUB(NOW(),INTERVAL 200 HOUR),DATE_SUB(NOW(),INTERVAL 200 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 4 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 1 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 2 HOUR)),
(70,38,54,13,'Ring group not reaching night desk','Low','Closed',DATE_SUB(NOW(),INTERVAL 400 HOUR),DATE_SUB(NOW(),INTERVAL 400 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 24 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 72 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 12 HOUR),DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 36 HOUR));
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 11,NULL,'Open',3,DATE_SUB(NOW(),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=11 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 12,NULL,'Open',6,DATE_SUB(NOW(),INTERVAL 5 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=12 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 12,'Open','In Progress',6,DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=12 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 13,NULL,'Open',9,DATE_SUB(NOW(),INTERVAL 9 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=13 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 13,'Open','In Progress',9,DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=13 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 13,'In Progress','Resolved',9,DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 36 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=13 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 14,NULL,'Open',13,DATE_SUB(NOW(),INTERVAL 20 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=14 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 14,'Open','In Progress',13,DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=14 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 14,'In Progress','Resolved',13,DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 12 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=14 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 14,'Resolved','Closed',13,DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 14 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=14 AND new_status='Closed');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 15,NULL,'Open',16,DATE_SUB(NOW(),INTERVAL 30 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=15 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 16,NULL,'Open',19,DATE_SUB(NOW(),INTERVAL 50 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=16 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 16,'Open','In Progress',19,DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=16 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 17,NULL,'Open',22,DATE_SUB(NOW(),INTERVAL 80 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=17 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 17,'Open','In Progress',22,DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=17 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 17,'In Progress','Resolved',22,DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=17 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 18,NULL,'Open',3,DATE_SUB(NOW(),INTERVAL 120 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=18 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 19,NULL,'Open',6,DATE_SUB(NOW(),INTERVAL 200 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=19 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 20,NULL,'Open',9,DATE_SUB(NOW(),INTERVAL 400 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=20 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 20,'Open','In Progress',9,DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=20 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 21,NULL,'Open',13,DATE_SUB(NOW(),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=21 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 21,'Open','In Progress',13,DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=21 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 21,'In Progress','Resolved',13,DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=21 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 22,NULL,'Open',16,DATE_SUB(NOW(),INTERVAL 5 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=22 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 22,'Open','In Progress',16,DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=22 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 22,'In Progress','Resolved',16,DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 36 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=22 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 22,'Resolved','Closed',16,DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 38 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=22 AND new_status='Closed');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 23,NULL,'Open',19,DATE_SUB(NOW(),INTERVAL 9 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=23 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 24,NULL,'Open',22,DATE_SUB(NOW(),INTERVAL 20 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=24 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 24,'Open','In Progress',22,DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=24 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 25,NULL,'Open',3,DATE_SUB(NOW(),INTERVAL 30 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=25 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 25,'Open','In Progress',3,DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=25 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 25,'In Progress','Resolved',3,DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 36 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=25 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 26,NULL,'Open',6,DATE_SUB(NOW(),INTERVAL 50 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=26 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 27,NULL,'Open',9,DATE_SUB(NOW(),INTERVAL 80 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=27 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 28,NULL,'Open',13,DATE_SUB(NOW(),INTERVAL 120 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=28 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 28,'Open','In Progress',13,DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=28 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 29,NULL,'Open',16,DATE_SUB(NOW(),INTERVAL 200 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=29 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 29,'Open','In Progress',16,DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=29 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 29,'In Progress','Resolved',16,DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=29 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 30,NULL,'Open',19,DATE_SUB(NOW(),INTERVAL 400 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=30 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 30,'Open','In Progress',19,DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=30 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 30,'In Progress','Resolved',19,DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 12 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=30 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 30,'Resolved','Closed',19,DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 14 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=30 AND new_status='Closed');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 31,NULL,'Open',22,DATE_SUB(NOW(),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=31 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 32,NULL,'Open',3,DATE_SUB(NOW(),INTERVAL 5 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=32 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 32,'Open','In Progress',3,DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=32 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 33,NULL,'Open',6,DATE_SUB(NOW(),INTERVAL 9 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=33 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 33,'Open','In Progress',6,DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=33 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 33,'In Progress','Resolved',6,DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=33 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 34,NULL,'Open',9,DATE_SUB(NOW(),INTERVAL 20 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=34 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 35,NULL,'Open',13,DATE_SUB(NOW(),INTERVAL 30 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=35 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 36,NULL,'Open',16,DATE_SUB(NOW(),INTERVAL 50 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=36 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 36,'Open','In Progress',16,DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=36 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 37,NULL,'Open',19,DATE_SUB(NOW(),INTERVAL 80 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=37 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 37,'Open','In Progress',19,DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=37 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 37,'In Progress','Resolved',19,DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 36 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=37 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 38,NULL,'Open',22,DATE_SUB(NOW(),INTERVAL 120 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=38 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 38,'Open','In Progress',22,DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=38 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 38,'In Progress','Resolved',22,DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 12 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=38 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 38,'Resolved','Closed',22,DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 14 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=38 AND new_status='Closed');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 39,NULL,'Open',3,DATE_SUB(NOW(),INTERVAL 200 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=39 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 40,NULL,'Open',6,DATE_SUB(NOW(),INTERVAL 400 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=40 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 40,'Open','In Progress',6,DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=40 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 41,NULL,'Open',9,DATE_SUB(NOW(),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=41 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 41,'Open','In Progress',9,DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=41 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 41,'In Progress','Resolved',9,DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=41 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 42,NULL,'Open',13,DATE_SUB(NOW(),INTERVAL 5 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=42 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 43,NULL,'Open',16,DATE_SUB(NOW(),INTERVAL 9 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=43 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 44,NULL,'Open',19,DATE_SUB(NOW(),INTERVAL 20 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=44 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 44,'Open','In Progress',19,DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=44 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 45,NULL,'Open',22,DATE_SUB(NOW(),INTERVAL 30 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=45 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 45,'Open','In Progress',22,DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=45 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 45,'In Progress','Resolved',22,DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=45 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 46,NULL,'Open',3,DATE_SUB(NOW(),INTERVAL 50 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=46 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 46,'Open','In Progress',3,DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=46 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 46,'In Progress','Resolved',3,DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 36 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=46 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 46,'Resolved','Closed',3,DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 38 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=46 AND new_status='Closed');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 47,NULL,'Open',6,DATE_SUB(NOW(),INTERVAL 80 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=47 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 48,NULL,'Open',9,DATE_SUB(NOW(),INTERVAL 120 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=48 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 48,'Open','In Progress',9,DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=48 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 49,NULL,'Open',13,DATE_SUB(NOW(),INTERVAL 200 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=49 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 49,'Open','In Progress',13,DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=49 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 49,'In Progress','Resolved',13,DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 36 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=49 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 50,NULL,'Open',16,DATE_SUB(NOW(),INTERVAL 400 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=50 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 51,NULL,'Open',19,DATE_SUB(NOW(),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=51 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 52,NULL,'Open',22,DATE_SUB(NOW(),INTERVAL 5 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=52 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 52,'Open','In Progress',22,DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=52 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 53,NULL,'Open',3,DATE_SUB(NOW(),INTERVAL 9 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=53 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 53,'Open','In Progress',3,DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=53 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 53,'In Progress','Resolved',3,DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=53 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 54,NULL,'Open',6,DATE_SUB(NOW(),INTERVAL 20 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=54 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 54,'Open','In Progress',6,DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=54 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 54,'In Progress','Resolved',6,DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 12 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=54 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 54,'Resolved','Closed',6,DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 14 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=54 AND new_status='Closed');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 55,NULL,'Open',9,DATE_SUB(NOW(),INTERVAL 30 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=55 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 56,NULL,'Open',13,DATE_SUB(NOW(),INTERVAL 50 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=56 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 56,'Open','In Progress',13,DATE_ADD(DATE_SUB(NOW(),INTERVAL 50 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=56 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 57,NULL,'Open',16,DATE_SUB(NOW(),INTERVAL 80 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=57 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 57,'Open','In Progress',16,DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=57 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 57,'In Progress','Resolved',16,DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=57 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 58,NULL,'Open',19,DATE_SUB(NOW(),INTERVAL 120 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=58 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 59,NULL,'Open',22,DATE_SUB(NOW(),INTERVAL 200 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=59 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 60,NULL,'Open',3,DATE_SUB(NOW(),INTERVAL 400 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=60 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 60,'Open','In Progress',3,DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=60 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 61,NULL,'Open',6,DATE_SUB(NOW(),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=61 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 61,'Open','In Progress',6,DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=61 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 61,'In Progress','Resolved',6,DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 36 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=61 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 62,NULL,'Open',9,DATE_SUB(NOW(),INTERVAL 5 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=62 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 62,'Open','In Progress',9,DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=62 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 62,'In Progress','Resolved',9,DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 12 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=62 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 62,'Resolved','Closed',9,DATE_ADD(DATE_SUB(NOW(),INTERVAL 5 HOUR),INTERVAL 14 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=62 AND new_status='Closed');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 63,NULL,'Open',13,DATE_SUB(NOW(),INTERVAL 9 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=63 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 64,NULL,'Open',16,DATE_SUB(NOW(),INTERVAL 20 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=64 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 64,'Open','In Progress',16,DATE_ADD(DATE_SUB(NOW(),INTERVAL 20 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=64 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 65,NULL,'Open',19,DATE_SUB(NOW(),INTERVAL 30 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=65 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 65,'Open','In Progress',19,DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=65 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 65,'In Progress','Resolved',19,DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=65 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 66,NULL,'Open',22,DATE_SUB(NOW(),INTERVAL 50 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=66 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 67,NULL,'Open',3,DATE_SUB(NOW(),INTERVAL 80 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=67 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 68,NULL,'Open',6,DATE_SUB(NOW(),INTERVAL 120 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=68 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 68,'Open','In Progress',6,DATE_ADD(DATE_SUB(NOW(),INTERVAL 120 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=68 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 69,NULL,'Open',9,DATE_SUB(NOW(),INTERVAL 200 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=69 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 69,'Open','In Progress',9,DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=69 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 69,'In Progress','Resolved',9,DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=69 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 70,NULL,'Open',13,DATE_SUB(NOW(),INTERVAL 400 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=70 AND new_status='Open');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 70,'Open','In Progress',13,DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 1 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=70 AND new_status='In Progress');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 70,'In Progress','Resolved',13,DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 36 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=70 AND new_status='Resolved');
INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by, changed_at) SELECT 70,'Resolved','Closed',13,DATE_ADD(DATE_SUB(NOW(),INTERVAL 400 HOUR),INTERVAL 38 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketHistory WHERE ticket_id=70 AND new_status='Closed');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 11,3,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=11 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 13,9,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=13 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 15,16,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=15 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 17,22,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=17 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 19,6,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=19 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 21,13,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=21 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 23,19,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=23 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 25,3,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=25 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 27,9,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=27 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 29,16,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=29 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 31,22,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=31 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 33,6,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=33 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 35,13,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=35 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 37,19,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=37 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 39,3,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=39 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 41,9,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=41 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 43,16,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=43 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 45,22,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=45 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 47,6,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=47 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 49,13,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=49 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 51,19,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=51 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 53,3,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=53 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 55,9,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=55 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 57,16,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=57 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 59,22,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=59 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 61,6,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 2 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=61 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 63,13,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 9 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=63 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 65,19,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 30 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=65 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 67,3,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 80 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=67 AND comment LIKE 'Checked the device%');
INSERT INTO TicketComments (ticket_id, user_id, comment, created_at) SELECT 69,9,'Checked the device and the network cable, following up with the branch.',DATE_ADD(DATE_SUB(NOW(),INTERVAL 200 HOUR),INTERVAL 2 HOUR) WHERE NOT EXISTS (SELECT 1 FROM TicketComments WHERE ticket_id=69 AND comment LIKE 'Checked the device%');
INSERT IGNORE INTO KnowledgeBase (kb_id, category, title, symptoms, solution, created_by) VALUES
(1,'No Dial Tone','Phone has no dial tone','Device shows Offline, no dial tone when lifting handset','Check PoE switch port and network cable, verify VLAN voice tagging, reboot phone, confirm extension is registered on Avaya CM.',2),
(2,'One-Way Audio','One-way audio on external calls','Caller hears agent but agent hears nothing (or reverse)','Check RTP port range on firewall, verify NAT/SBC settings, test with internal call to isolate trunk vs LAN.',2),
(3,'Echo','Echo during calls','Users hear their own voice echoed','Lower handset/headset volume, enable echo cancellation, check for analog trunk issues and replace faulty handset.',2),
(4,'Call Drops','Calls drop after a few minutes','Established calls disconnect randomly','Check switch port errors, QoS DSCP marking, SIP session timers, and firmware version on the phone.',2),
(5,'Registration','Phone not registering','Phone stuck at Discovering / no service','Verify DHCP option 242/176, TFTP/HTTPS provisioning server reachability, and extension credentials.',2),
(6,'Voice Quality','Poor voice quality / jitter','Choppy or robotic voice','Check bandwidth and QoS queues, look for duplex mismatch, run ping to gateway measuring jitter and packet loss.',2),
(7,'Transfer','Cannot transfer calls','Transfer button fails or call is lost','Check COR/COS permissions for the extension, feature access codes, and that both parties are on the same system.',2),
(8,'Voicemail','Voicemail light stuck on','Message waiting lamp stays lit with no messages','Clear MWI from Avaya Messaging, check mailbox sync, reboot phone if lamp persists.',2),
(9,'Caller ID','Caller ID not showing','Incoming calls show Unknown','Verify trunk caller ID delivery with provider, check public-unknown-numbering table and display settings.',2),
(10,'Ring Group','Ring group not ringing all phones','Some group members never ring','Check hunt group membership, agent login state, coverage path and Do Not Disturb on member extensions.',2),
(11,'Firmware','Phone rebooting randomly','Phone restarts during the day','Check PoE power budget on switch, update firmware to supported release, replace faulty power injector.',2),
(12,'Headset','Headset audio very low','Headset volume too low or mic not working','Check headset compatibility and EHS cable, adjust audio settings on phone, test with another headset.',2);
INSERT IGNORE INTO SlaPolicies (priority, response_hours, resolution_hours) VALUES ('High',1,4),('Medium',4,24),('Low',24,72);
INSERT IGNORE INTO AuditLog (log_id, user_id, username, action, created_at) VALUES
(100,1,'ahmed.admin','Added customer #11',DATE_SUB(NOW(),INTERVAL 3 HOUR)),
(101,2,'sara.network','Updated device status #12',DATE_SUB(NOW(),INTERVAL 10 HOUR)),
(102,3,'omar.support','Created ticket #13',DATE_SUB(NOW(),INTERVAL 17 HOUR)),
(103,6,'nour.support','Updated ticket status #14',DATE_SUB(NOW(),INTERVAL 24 HOUR)),
(104,9,'laila.support','Added branch #15',DATE_SUB(NOW(),INTERVAL 31 HOUR)),
(105,13,'salma.support','Linked device to extension #16',DATE_SUB(NOW(),INTERVAL 38 HOUR)),
(106,16,'mostafa.support','Added employee #17',DATE_SUB(NOW(),INTERVAL 45 HOUR)),
(107,1,'ahmed.admin','Updated extension #18',DATE_SUB(NOW(),INTERVAL 52 HOUR)),
(108,2,'sara.network','Resolved ticket #19',DATE_SUB(NOW(),INTERVAL 59 HOUR)),
(109,3,'omar.support','Exported report #20',DATE_SUB(NOW(),INTERVAL 66 HOUR)),
(110,6,'nour.support','Added customer #21',DATE_SUB(NOW(),INTERVAL 73 HOUR)),
(111,9,'laila.support','Updated device status #22',DATE_SUB(NOW(),INTERVAL 80 HOUR)),
(112,13,'salma.support','Created ticket #23',DATE_SUB(NOW(),INTERVAL 87 HOUR)),
(113,16,'mostafa.support','Updated ticket status #24',DATE_SUB(NOW(),INTERVAL 94 HOUR)),
(114,1,'ahmed.admin','Added branch #25',DATE_SUB(NOW(),INTERVAL 101 HOUR)),
(115,2,'sara.network','Linked device to extension #26',DATE_SUB(NOW(),INTERVAL 108 HOUR)),
(116,3,'omar.support','Added employee #27',DATE_SUB(NOW(),INTERVAL 115 HOUR)),
(117,6,'nour.support','Updated extension #28',DATE_SUB(NOW(),INTERVAL 122 HOUR)),
(118,9,'laila.support','Resolved ticket #29',DATE_SUB(NOW(),INTERVAL 129 HOUR)),
(119,13,'salma.support','Exported report #30',DATE_SUB(NOW(),INTERVAL 136 HOUR)),
(120,16,'mostafa.support','Added customer #31',DATE_SUB(NOW(),INTERVAL 143 HOUR)),
(121,1,'ahmed.admin','Updated device status #32',DATE_SUB(NOW(),INTERVAL 150 HOUR)),
(122,2,'sara.network','Created ticket #33',DATE_SUB(NOW(),INTERVAL 157 HOUR)),
(123,3,'omar.support','Updated ticket status #34',DATE_SUB(NOW(),INTERVAL 164 HOUR)),
(124,6,'nour.support','Added branch #35',DATE_SUB(NOW(),INTERVAL 171 HOUR)),
(125,9,'laila.support','Linked device to extension #36',DATE_SUB(NOW(),INTERVAL 178 HOUR)),
(126,13,'salma.support','Added employee #37',DATE_SUB(NOW(),INTERVAL 185 HOUR)),
(127,16,'mostafa.support','Updated extension #38',DATE_SUB(NOW(),INTERVAL 192 HOUR)),
(128,1,'ahmed.admin','Resolved ticket #39',DATE_SUB(NOW(),INTERVAL 199 HOUR)),
(129,2,'sara.network','Exported report #40',DATE_SUB(NOW(),INTERVAL 206 HOUR)),
(130,3,'omar.support','Added customer #41',DATE_SUB(NOW(),INTERVAL 213 HOUR)),
(131,6,'nour.support','Updated device status #42',DATE_SUB(NOW(),INTERVAL 220 HOUR)),
(132,9,'laila.support','Created ticket #43',DATE_SUB(NOW(),INTERVAL 227 HOUR)),
(133,13,'salma.support','Updated ticket status #44',DATE_SUB(NOW(),INTERVAL 234 HOUR)),
(134,16,'mostafa.support','Added branch #45',DATE_SUB(NOW(),INTERVAL 241 HOUR)),
(135,1,'ahmed.admin','Linked device to extension #46',DATE_SUB(NOW(),INTERVAL 248 HOUR)),
(136,2,'sara.network','Added employee #47',DATE_SUB(NOW(),INTERVAL 255 HOUR)),
(137,3,'omar.support','Updated extension #48',DATE_SUB(NOW(),INTERVAL 262 HOUR)),
(138,6,'nour.support','Resolved ticket #49',DATE_SUB(NOW(),INTERVAL 269 HOUR)),
(139,9,'laila.support','Exported report #50',DATE_SUB(NOW(),INTERVAL 276 HOUR));
INSERT IGNORE INTO Notifications (notification_id, user_id, type, title, message, ticket_id, device_id, is_read, created_at) VALUES
(100,3,'ticket','Ticket #11 assigned to you','A new ticket was assigned to you.',11,NULL,0,DATE_SUB(NOW(),INTERVAL 2 HOUR)),
(101,6,'ticket','Ticket #14 assigned to you','A new ticket was assigned to you.',14,NULL,0,DATE_SUB(NOW(),INTERVAL 3 HOUR)),
(102,9,'ticket','Ticket #17 assigned to you','A new ticket was assigned to you.',17,NULL,0,DATE_SUB(NOW(),INTERVAL 4 HOUR)),
(103,13,'ticket','Ticket #20 assigned to you','A new ticket was assigned to you.',20,NULL,0,DATE_SUB(NOW(),INTERVAL 5 HOUR)),
(104,16,'ticket','Ticket #23 assigned to you','A new ticket was assigned to you.',23,NULL,0,DATE_SUB(NOW(),INTERVAL 6 HOUR)),
(105,19,'ticket','Ticket #26 assigned to you','A new ticket was assigned to you.',26,NULL,0,DATE_SUB(NOW(),INTERVAL 7 HOUR)),
(106,22,'ticket','Ticket #29 assigned to you','A new ticket was assigned to you.',29,NULL,0,DATE_SUB(NOW(),INTERVAL 8 HOUR));

-- ===== v3 seed: customer portal user, contracts, warranty, history =====
-- (01_schema.sql adds role 'Customer' + all new columns/tables first)
INSERT IGNORE INTO Users (user_id, username, password_hash, role, customer_id) VALUES
(101,'four.seasons','f255344b4f776699f0f44e765aa0a98e:247a685a41fe352685227cd8e8431895a0396f18f041527c62e2aedaa51ab7d313a08cd8bacde7750ffbdc3e53cdf07fa39694e0ad17f108fb3d6e4b4ac044fd','Customer',1);
UPDATE Users SET customer_id=1, role='Customer' WHERE username='four.seasons' AND customer_id IS NULL;

INSERT IGNORE INTO Contracts (contract_id, customer_id, service_type, start_date, end_date, status, notes) VALUES
(1,1,'Premium Support 24/7',DATE_SUB(CURDATE(),INTERVAL 200 DAY),DATE_ADD(CURDATE(),INTERVAL 165 DAY),'Active','Avaya Aura support + quarterly maintenance'),
(2,2,'Standard Support',DATE_SUB(CURDATE(),INTERVAL 300 DAY),DATE_ADD(CURDATE(),INTERVAL 20 DAY),'Active','Renewal due soon'),
(3,3,'Premium Support 24/7',DATE_SUB(CURDATE(),INTERVAL 100 DAY),DATE_ADD(CURDATE(),INTERVAL 265 DAY),'Active','Enterprise SLA'),
(4,4,'Standard Support',DATE_SUB(CURDATE(),INTERVAL 340 DAY),DATE_ADD(CURDATE(),INTERVAL 25 DAY),'Active','Hotel PBX maintenance'),
(5,5,'Basic Support',DATE_SUB(CURDATE(),INTERVAL 400 DAY),DATE_SUB(CURDATE(),INTERVAL 35 DAY),'Expired','Awaiting renewal'),
(6,6,'Premium Support 24/7',DATE_SUB(CURDATE(),INTERVAL 60 DAY),DATE_ADD(CURDATE(),INTERVAL 305 DAY),'Active',''),
(7,7,'Standard Support',DATE_SUB(CURDATE(),INTERVAL 150 DAY),DATE_ADD(CURDATE(),INTERVAL 215 DAY),'Active',''),
(8,8,'Basic Support',DATE_SUB(CURDATE(),INTERVAL 320 DAY),DATE_ADD(CURDATE(),INTERVAL 45 DAY),'Active',''),
(9,9,'Premium Support 24/7',DATE_SUB(CURDATE(),INTERVAL 90 DAY),DATE_ADD(CURDATE(),INTERVAL 275 DAY),'Active','Banking sector SLA'),
(10,10,'Standard Support',DATE_SUB(CURDATE(),INTERVAL 180 DAY),DATE_ADD(CURDATE(),INTERVAL 185 DAY),'Active',''),
(11,11,'Standard Support',DATE_SUB(CURDATE(),INTERVAL 120 DAY),DATE_ADD(CURDATE(),INTERVAL 245 DAY),'Active',''),
(12,12,'Basic Support',DATE_SUB(CURDATE(),INTERVAL 360 DAY),DATE_ADD(CURDATE(),INTERVAL 5 DAY),'Active','Renewal urgent');

-- Warranty + supplier for existing devices (only where not set yet)
UPDATE Devices SET supplier='Avaya Egypt Partner', warranty_end_date=DATE_ADD(CURDATE(),INTERVAL 540 DAY) WHERE warranty_end_date IS NULL AND device_id % 5 = 0;
UPDATE Devices SET supplier='TechData Egypt', warranty_end_date=DATE_ADD(CURDATE(),INTERVAL 25 DAY) WHERE warranty_end_date IS NULL AND device_id % 5 = 1;
UPDATE Devices SET supplier='Avaya Egypt Partner', warranty_end_date=DATE_ADD(CURDATE(),INTERVAL 6 DAY) WHERE warranty_end_date IS NULL AND device_id % 5 = 2;
UPDATE Devices SET supplier='Orange Business Services', warranty_end_date=DATE_SUB(CURDATE(),INTERVAL 40 DAY) WHERE warranty_end_date IS NULL AND device_id % 5 = 3;
UPDATE Devices SET supplier='TechData Egypt', warranty_end_date=DATE_ADD(CURDATE(),INTERVAL 300 DAY) WHERE warranty_end_date IS NULL AND device_id % 5 = 4;

INSERT INTO ExtensionHistory (extension_id, extension_number, action, old_value, new_value, changed_by)
SELECT extension_id, extension_number, 'Created', NULL, CONCAT('Assigned to employee #',employee_id), 2
FROM Extensions WHERE NOT EXISTS (SELECT 1 FROM ExtensionHistory h WHERE h.extension_number=Extensions.extension_number AND h.action='Created');

-- ===== v4 use-case fields, settings, permissions and suggested-feature seed =====
UPDATE Users SET full_name=COALESCE(NULLIF(full_name,''),CONCAT(UPPER(SUBSTRING(REPLACE(REPLACE(username,'.',' '),'_',' '),1,1)),SUBSTRING(REPLACE(REPLACE(username,'.',' '),'_',' '),2))),
  email=COALESCE(NULLIF(email,''),CONCAT(username,'@voipconnect.local')), is_active=COALESCE(is_active,1);
UPDATE Customers SET
  tax_code=COALESCE(NULLIF(tax_code,''),CONCAT('EG-TAX-',LPAD(customer_id,6,'0'))),
  registration_code=COALESCE(NULLIF(registration_code,''),CONCAT('CR-',100000+customer_id)),
  contract_status=COALESCE(NULLIF(contract_status,''),'Active'),
  notes=COALESCE(NULLIF(notes,''),CONCAT(type,' customer managed by VOIP CONNECT support team.')),
  primary_contact_name=COALESCE(NULLIF(primary_contact_name,''),'Primary Contact'),
  primary_contact_phone=COALESCE(NULLIF(primary_contact_phone,''),CONCAT('+20 100 ',LPAD(customer_id,4,'0'))),
  primary_contact_email=COALESCE(NULLIF(primary_contact_email,''),CONCAT('contact',customer_id,'@customer.local')),
  technical_contact_name=COALESCE(NULLIF(technical_contact_name,''),'IT / Telecom Manager'),
  technical_contact_phone=COALESCE(NULLIF(technical_contact_phone,''),CONCAT('+20 101 ',LPAD(customer_id,4,'0'))),
  technical_contact_email=COALESCE(NULLIF(technical_contact_email,''),CONCAT('it',customer_id,'@customer.local'));
UPDATE Branches SET code=COALESCE(NULLIF(code,''),CONCAT('BR-',LPAD(branch_id,4,'0'))),
  city=COALESCE(NULLIF(city,''),CASE
    WHEN address LIKE '%Alexandria%' OR name LIKE '%Alexandria%' THEN 'Alexandria'
    WHEN address LIKE '%Giza%' OR name LIKE '%Giza%' OR address LIKE '%Dokki%' OR address LIKE '%Smart Village%' OR address LIKE '%Pyramids%' THEN 'Giza'
    WHEN address LIKE '%Sharm%' THEN 'Sharm El Sheikh'
    WHEN address LIKE '%Hurghada%' THEN 'Hurghada'
    WHEN address LIKE '%Luxor%' THEN 'Luxor'
    WHEN address LIKE '%Aswan%' THEN 'Aswan'
    WHEN address LIKE '%Mansoura%' THEN 'Mansoura'
    WHEN address LIKE '%Tanta%' THEN 'Tanta'
    ELSE 'Cairo' END),
  network_subnet=COALESCE(NULLIF(network_subnet,''),CONCAT('10.',20+branch_id,'.0.0/24')),
  network_notes=COALESCE(NULLIF(network_notes,''),'Voice VLAN with QoS; Avaya gateway and PoE switching recorded manually.'),
  latitude=COALESCE(latitude,CASE
    WHEN address LIKE '%Alexandria%' OR name LIKE '%Alexandria%' THEN 31.2001
    WHEN address LIKE '%Giza%' OR address LIKE '%Dokki%' OR address LIKE '%Pyramids%' THEN 30.0131
    WHEN address LIKE '%Smart Village%' THEN 30.0715
    WHEN address LIKE '%Sharm%' THEN 27.9158
    WHEN address LIKE '%Hurghada%' THEN 27.2579
    WHEN address LIKE '%Luxor%' THEN 25.6872
    WHEN address LIKE '%Aswan%' THEN 24.0889
    WHEN address LIKE '%Mansoura%' THEN 31.0409
    WHEN address LIKE '%Tanta%' THEN 30.7865
    ELSE 30.0444 END + ((branch_id%9)-4)*0.006),
  longitude=COALESCE(longitude,CASE
    WHEN address LIKE '%Alexandria%' OR name LIKE '%Alexandria%' THEN 29.9187
    WHEN address LIKE '%Giza%' OR address LIKE '%Dokki%' OR address LIKE '%Pyramids%' THEN 31.2089
    WHEN address LIKE '%Smart Village%' THEN 31.0170
    WHEN address LIKE '%Sharm%' THEN 34.3300
    WHEN address LIKE '%Hurghada%' THEN 33.8116
    WHEN address LIKE '%Luxor%' THEN 32.6396
    WHEN address LIKE '%Aswan%' THEN 32.8998
    WHEN address LIKE '%Mansoura%' THEN 31.3785
    WHEN address LIKE '%Tanta%' THEN 31.0004
    ELSE 31.2357 END + ((branch_id%11)-5)*0.006);
UPDATE Employees SET department=COALESCE(NULLIF(department,''),CASE
    WHEN job_title LIKE '%IT%' OR job_title LIKE '%Support%' THEN 'IT & Telecom'
    WHEN job_title LIKE '%Manager%' THEN 'Management'
    WHEN job_title LIKE '%Cashier%' OR job_title LIKE '%Waiter%' THEN 'Operations'
    ELSE 'Front Office' END),
  email=COALESCE(NULLIF(email,''),CONCAT('employee',employee_id,'@customer.local')),
  status=COALESCE(NULLIF(status,''),'Active');
UPDATE Extensions x JOIN Employees e ON e.employee_id=x.employee_id SET
  x.branch_id=COALESCE(x.branch_id,e.branch_id),
  x.label=COALESCE(NULLIF(x.label,''),CONCAT('Ext ',x.extension_number,' - ',e.name)),
  x.sip_uri=COALESCE(NULLIF(x.sip_uri,''),CONCAT('sip:',x.extension_number,'@voipconnect.local')),
  x.status=COALESCE(NULLIF(x.status,''),'Active');
UPDATE Devices SET vendor=COALESCE(NULLIF(vendor,''),'Avaya'),
  model=COALESCE(NULLIF(model,''),CASE device_id%4 WHEN 0 THEN 'Avaya J179' WHEN 1 THEN 'Avaya J159' WHEN 2 THEN 'Avaya 9611G' ELSE 'Avaya J169' END),
  device_type=COALESCE(NULLIF(device_type,''),'IP Phone'),
  firmware_version=COALESCE(NULLIF(firmware_version,''),CONCAT('7.1.',device_id%9)),
  serial_number=COALESCE(NULLIF(serial_number,''),CONCAT('AVY-',LPAD(device_id,8,'0'))),
  mac_address=COALESCE(NULLIF(mac_address,''),CONCAT('00:1B:44:',LPAD(HEX(device_id DIV 256),2,'0'),':',LPAD(HEX(device_id MOD 256),2,'0'),':',LPAD(HEX((device_id*7) MOD 256),2,'0'))),
  ip_address=COALESCE(NULLIF(ip_address,''),CONCAT('10.',20+branch_id,'.1.',20+(device_id%200))),
  diagnostic_remarks=COALESCE(NULLIF(diagnostic_remarks,''),CASE status WHEN 'Offline' THEN 'Check PoE switch port and LAN cabling.' WHEN 'Warning' THEN 'Monitor registration and voice quality.' ELSE 'Registered normally at last manual check.' END);
UPDATE Tickets SET subject=COALESCE(NULLIF(subject,''),LEFT(description,120)),
  category=COALESCE(NULLIF(category,''),CASE
    WHEN description LIKE '%offline%' OR description LIKE '%disconnect%' THEN 'Connectivity'
    WHEN description LIKE '%quality%' OR description LIKE '%echo%' OR description LIKE '%voice%' THEN 'Voice Quality'
    WHEN description LIKE '%extension%' THEN 'Extension'
    WHEN description LIKE '%install%' OR description LIKE '%new%' THEN 'Installation'
    WHEN description LIKE '%screen%' OR description LIKE '%phone%' THEN 'Device Hardware'
    ELSE 'General Support' END);
UPDATE Tickets SET satisfaction_rating=5,satisfaction_comment='Resolved professionally and followed up.',rated_at=COALESCE(rated_at,NOW())
  WHERE status='Closed' AND satisfaction_rating IS NULL AND ticket_id%2=0;
UPDATE Tickets SET satisfaction_rating=4,satisfaction_comment='Good support, issue is resolved.',rated_at=COALESCE(rated_at,NOW())
  WHERE status='Closed' AND satisfaction_rating IS NULL;
UPDATE AuditLog SET module=CASE
  WHEN action LIKE '%ticket%' THEN 'tickets' WHEN action LIKE '%device%' THEN 'devices'
  WHEN action LIKE '%customer%' THEN 'customers' WHEN action LIKE '%branch%' THEN 'branches'
  WHEN action LIKE '%extension%' THEN 'extensions' WHEN action LIKE '%employee%' THEN 'employees'
  WHEN action LIKE '%contract%' THEN 'contracts' WHEN action LIKE '%user%' OR action LIKE '%password%' OR action LIKE '%Signed%' THEN 'users'
  WHEN action LIKE '%backup%' OR action LIKE '%Restore%' THEN 'backup'
  ELSE 'system' END WHERE module IS NULL;

INSERT IGNORE INTO Settings(setting_key,setting_value,description) VALUES
('extension_pattern','^[0-9]{3,6}$','Allowed extension number format (regular expression)'),
('extension_numbering_policy','3 to 6 digits; unique across the system','Extension numbering policy shown to administrators'),
('alert_recurring_device_threshold','3','Tickets per device in 30 days before recurring-fault alert'),
('alert_recurring_branch_threshold','5','Tickets per branch in 30 days before recurring-fault alert'),
('alert_sla_warning_hours','4','Hours before SLA breach to warn'),
('session_timeout_hours','8','Sign-in session timeout in hours'),
('email_enabled','0','1 = queue email notifications in Email Outbox'),
('smtp_host','','SMTP host (stored for configuration; outbox remains queued until a mail transport is configured)'),
('smtp_port','587','SMTP port'),
('smtp_username','','SMTP username'),
('smtp_from','support@voipconnect.local','Email From address'),
('public_status_enabled','1','Show aggregated public status page');
INSERT IGNORE INTO SlaPolicies(priority,response_hours,resolution_hours) VALUES('Critical',0.50,2);

-- Fine-grained permission defaults (INSERT IGNORE preserves administrator edits).
INSERT IGNORE INTO RolePermissions(role,module,can_view,can_create,can_edit,can_delete)
SELECT r.role,m.module,
  CASE WHEN r.role='Administrator' THEN 1 WHEN r.role='Customer' AND m.module IN ('dashboard','tickets','contracts','devices','branches','map') THEN 1 WHEN r.role<>'Customer' THEN 1 ELSE 0 END,
  CASE WHEN r.role='Administrator' THEN 1 WHEN r.role='Network Administrator' AND m.module IN ('customers','branches','employees','extensions','devices','contracts','knowledge','tickets','chat') THEN 1 WHEN r.role='Support Agent' AND m.module IN ('tickets','chat') THEN 1 WHEN r.role='Customer' AND m.module='tickets' THEN 1 ELSE 0 END,
  CASE WHEN r.role='Administrator' THEN 1 WHEN r.role='Network Administrator' AND m.module IN ('customers','branches','employees','extensions','devices','contracts','knowledge','tickets','chat') THEN 1 WHEN r.role='Support Agent' AND m.module IN ('tickets','chat') THEN 1 ELSE 0 END,
  CASE WHEN r.role='Administrator' THEN 1 WHEN r.role='Network Administrator' AND m.module IN ('customers','branches','employees','extensions','devices','contracts','knowledge') THEN 1 ELSE 0 END
FROM (SELECT 'Administrator' role UNION SELECT 'Network Administrator' UNION SELECT 'Support Agent' UNION SELECT 'Customer') r
CROSS JOIN (SELECT 'dashboard' module UNION SELECT 'customers' UNION SELECT 'branches' UNION SELECT 'employees' UNION SELECT 'extensions' UNION SELECT 'devices' UNION SELECT 'tickets' UNION SELECT 'contracts' UNION SELECT 'knowledge' UNION SELECT 'reports' UNION SELECT 'users' UNION SELECT 'audit' UNION SELECT 'settings' UNION SELECT 'chat' UNION SELECT 'map' UNION SELECT 'backup' UNION SELECT 'email' UNION SELECT 'scheduled_reports' UNION SELECT 'permissions') m;

INSERT INTO ChatMessages(user_id,message,created_at)
SELECT 1,'Welcome to the VOIP CONNECT team chat. Please share urgent Avaya incidents here.',DATE_SUB(NOW(),INTERVAL 5 HOUR)
WHERE NOT EXISTS(SELECT 1 FROM ChatMessages WHERE message LIKE 'Welcome to the VOIP CONNECT team chat%');
INSERT INTO ChatMessages(user_id,message,created_at)
SELECT 2,'Reminder: check Warning devices and upcoming maintenance before the weekly review.',DATE_SUB(NOW(),INTERVAL 4 HOUR)
WHERE NOT EXISTS(SELECT 1 FROM ChatMessages WHERE message LIKE 'Reminder: check Warning devices%');
INSERT INTO ChatMessages(user_id,message,created_at)
SELECT 3,'I am following up the open hotel tickets and will update SLA risks here.',DATE_SUB(NOW(),INTERVAL 3 HOUR)
WHERE NOT EXISTS(SELECT 1 FROM ChatMessages WHERE message LIKE 'I am following up the open hotel tickets%');

INSERT INTO CustomerMilestones(customer_id,title,notes,milestone_date,created_by)
SELECT customer_id,'Avaya VoIP service onboarded','Initial branches, extensions and devices recorded in VOIP CONNECT.',DATE_SUB(CURDATE(),INTERVAL 180+customer_id DAY),1
FROM Customers WHERE NOT EXISTS(SELECT 1 FROM CustomerMilestones m WHERE m.customer_id=Customers.customer_id AND m.title='Avaya VoIP service onboarded');
INSERT INTO ScheduledReports(name,frequency,day_of_week,run_time,customer_id,is_active,next_run_at,created_by)
SELECT 'Weekly management service report','Weekly',1,'09:00:00',NULL,1,DATE_ADD(NOW(),INTERVAL 7 DAY),1
WHERE NOT EXISTS(SELECT 1 FROM ScheduledReports WHERE name='Weekly management service report');
INSERT INTO EmailOutbox(user_id,recipient,subject,body,status)
SELECT 1,'admin@voipconnect.local','VOIP CONNECT email outbox ready','Email notifications are queued here until SMTP transport is configured. No message is claimed as sent while queued.','Queued'
WHERE NOT EXISTS(SELECT 1 FROM EmailOutbox WHERE subject='VOIP CONNECT email outbox ready');
