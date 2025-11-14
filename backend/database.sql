DROP DATABASE IF EXISTS disorder_and_remedies;
CREATE DATABASE disorder_and_remedies;
USE disorder_and_remedies;

-- ============================================================
-- TABLES
-- ============================================================

CREATE TABLE diseases (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    source VARCHAR(255),
    cause TEXT,
    severity ENUM('Mild', 'Moderate', 'Severe') DEFAULT 'Moderate',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE symptoms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE remedies (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100),
    generic_name VARCHAR(255),
    brand_name VARCHAR(255),
    description TEXT,
    dosage VARCHAR(100),
    side_effects TEXT,
    instruction TEXT,
    ingredients TEXT,
    preparation TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE health_tips (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    content TEXT,
    benefit TEXT,
    category VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE prevention (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    prevention_type ENUM('Lifestyle','Diet','Exercise','Hygiene','General'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE disease_symptoms (
    disease_id INT,
    symptom_id INT,
    duration VARCHAR(100),
    severity ENUM('Mild','Moderate','Severe','Critical'),
    PRIMARY KEY (disease_id, symptom_id),
    FOREIGN KEY (disease_id) REFERENCES diseases(id) ON DELETE CASCADE,
    FOREIGN KEY (symptom_id) REFERENCES symptoms(id) ON DELETE CASCADE
);

CREATE TABLE disease_remedies (
    disease_id INT,
    remedy_id INT,
    effectiveness ENUM('Low','Medium','High'),
    PRIMARY KEY (disease_id, remedy_id),
    FOREIGN KEY (disease_id) REFERENCES diseases(id) ON DELETE CASCADE,
    FOREIGN KEY (remedy_id) REFERENCES remedies(id) ON DELETE CASCADE
);

CREATE TABLE disease_health_tips (
    disease_id INT,
    health_tip_id INT,
    PRIMARY KEY (disease_id, health_tip_id),
    FOREIGN KEY (disease_id) REFERENCES diseases(id) ON DELETE CASCADE,
    FOREIGN KEY (health_tip_id) REFERENCES health_tips(id) ON DELETE CASCADE
);

CREATE TABLE disease_prevention (
    disease_id INT,
    prevention_id INT,
    effectiveness ENUM('Low','Medium','High'),
    PRIMARY KEY (disease_id, prevention_id),
    FOREIGN KEY (disease_id) REFERENCES diseases(id) ON DELETE CASCADE,
    FOREIGN KEY (prevention_id) REFERENCES prevention(id) ON DELETE CASCADE
);

-- ============================================================
-- NEW: AUTHENTICATION TABLES
-- ============================================================

-- Users table for signup/login (stores bcrypt-hashed passwords)
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Search history table for logged-in users
CREATE TABLE IF NOT EXISTS search_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    query VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX (user_id),
    INDEX (created_at)
);

-- ============================================================
-- INSERT DATA — 20 DISEASES
-- ============================================================

INSERT INTO diseases (name, description, source, cause, severity) VALUES
('Common Cold','Viral infection of upper respiratory tract','CDC','Rhinovirus','Mild'),
('Influenza','Highly contagious viral illness','WHO','Influenza virus','Moderate'),
('Migraine','Intense recurring headache','Mayo Clinic','Genetics / triggers','Moderate'),
('Diabetes Type 2','Chronic condition affecting glucose','NIH','Insulin resistance','Severe'),
('Hypertension','Consistently high blood pressure','AHA','Genetic + lifestyle','Severe'),
('Asthma','Chronic airway inflammation','CDC','Allergens, pollution','Moderate'),
('Acid Reflux','Acid flowing back into esophagus','WebMD','Weak LES muscle','Mild'),
('Arthritis','Joint inflammation','Arthritis Foundation','Autoimmune or wear','Moderate'),
('Insomnia','Difficulty sleeping','Sleep Foundation','Stress, habits','Mild'),
('Anxiety Disorder','Excessive fear / worry','NIMH','Genetics + stress','Moderate'),
('Depression','Persistent sadness','NIMH','Biological + life events','Severe'),
('Eczema','Skin inflammation','AAD','Immune overreaction','Mild'),
('Acne','Clogged hair follicles','AAD','Oil + bacteria','Mild'),
('Constipation','Difficulty passing stools','Mayo Clinic','Low fiber, dehydration','Mild'),
('Diarrhea','Loose stools','CDC','Infections or intolerance','Mild'),
('Allergic Rhinitis','Allergic nasal inflammation','AAAAI','Pollen, dust','Mild'),
('Bronchitis','Inflamed bronchial tubes','NHLBI','Viruses, smoking','Moderate'),
('Gastritis','Inflamed stomach lining','Cleveland Clinic','H. pylori, alcohol','Moderate'),
('Sinusitis','Inflamed sinuses','AAO-HNS','Cold, allergies','Mild'),
('Anemia','Low RBC count','NHLBI','Iron deficiency','Moderate');

-- ============================================================
-- INSERT DATA — 20 SYMPTOMS
-- ============================================================

INSERT INTO symptoms (name, description) VALUES
('Fever','High body temperature'),
('Cough','Forceful expulsion of air'),
('Headache','Pain in head region'),
('Fatigue','Extreme tiredness'),
('Nausea','Urge to vomit'),
('Runny Nose','Excess mucus'),
('Sore Throat','Throat irritation'),
('Shortness of Breath','Difficulty breathing'),
('Chest Pain','Pain in chest'),
('Dizziness','Feeling unsteady'),
('Joint Pain','Pain in joints'),
('Skin Rash','Inflamed skin patches'),
('Abdominal Pain','Pain in stomach'),
('Sneezing','Explosive nasal expulsion'),
('Wheezing','Whistling breath sound'),
('Insomnia','Difficulty sleeping'),
('Loss of Appetite','Reduced desire to eat'),
('Muscle Ache','Pain in muscles'),
('Congestion','Blocked nasal passage'),
('Palpitations','Fast heartbeat');

-- ============================================================
-- INSERT DATA — 20 REMEDIES
-- ============================================================

INSERT INTO remedies (name,type,generic_name,brand_name,description,ingredients,preparation,instruction,dosage,side_effects) VALUES
('Honey Lemon Tea','Herbal','N/A','Homemade','Soothes throat','Honey, Lemon','Mix with warm water','Sip warm','2-3/day','None'),
('Ginger Tea','Herbal','N/A','Homemade','Reduces nausea','Ginger','Boil 10 minutes','Drink warm','2/day','Heartburn'),
('Turmeric Milk','Herbal','Curcumin','Golden Milk','Anti-inflammatory','Turmeric + Milk','Heat and mix','Drink before bed','1 cup','Safe'),
('Steam Inhalation','Physical','N/A','N/A','Clears congestion','Hot Water','Inhale steam','Use towel over head','10 min','Burn risk'),
('Garlic Remedy','Herbal','Allium','N/A','Natural antibiotic','Garlic','Crush and eat','Swallow with water','1/day','Odor'),
('Apple Cider Vinegar','Natural','Acetic Acid','Bragg','Improves digestion','ACV + Water','Dilute and drink','Before meals','1-2 tbsp','Tooth enamel risk'),
('Aloe Vera Juice','Herbal','Aloe','Lily of Desert','Soothes stomach','Aloe gel','Blend with water','Drink cold','2/day','Loose stool'),
('Peppermint Tea','Herbal','Peppermint','Celestial','Digestive relief','Mint leaves','Steep 5 min','Drink after meals','2/day','May worsen reflux'),
('Chamomile Tea','Herbal','Chamomile','TM','Promotes sleep','Flowers','Steep 5 min','Drink slowly','1/day','Allergy'),
('Saltwater Gargle','Physical','Salt','N/A','Reduces throat pain','Salt + Water','Gargle','Do not swallow','3/day','None'),
('Cinnamon Honey','Herbal','Cinnamon','N/A','Boosts immunity','Cinnamon + Honey','Mix well','Consume directly','2/day','Toxic in excess'),
('Fennel Seeds','Herbal','Fennel','N/A','Aids digestion','Fennel','Chew','After meals','Daily','Safe'),
('Basil Tea','Herbal','Tulsi','Tulsi Tea','Stress relief','Basil','Steep 5 min','Sip slowly','2/day','None'),
('Banana','Dietary','Musa','N/A','Restores potassium','Banana','Eat fresh','Eat slowly','1/day','Constipation'),
('Probiotics','Supplement','Lacto/Bifido','Culturelle','Gut health','Yogurt','Consume','With food','1/day','Gas'),
('Flaxseed','Dietary','Linum','BRM','Fiber source','Flaxseed','Mix in water','Drink','1 tbsp','Blockage if dry'),
('Green Tea','Herbal','Camellia','Lipton','Antioxidant','Tea leaves','Steep 3 min','Do not drink empty stomach','2 cups','Caffeine'),
('Warm Compress','Physical','Heat','N/A','Pain relief','Warm towel','Apply','Avoid too hot','15 min','None'),
('Coconut Oil Pulling','Physical','Coconut','Nutiva','Oral cleansing','Oil','Swish','Do not swallow','15 min','None'),
('Oatmeal Bath','Physical','Oats','Aveeno','Soothes skin','Oatmeal','Add to bath','Soak','20 min','None');

-- ============================================================
-- INSERT DATA — 20 HEALTH TIPS
-- ============================================================

INSERT INTO health_tips (title, description, content, benefit, category) VALUES
('Stay Hydrated','Drink enough water','Carry a bottle','Improves all functions','General'),
('Regular Exercise','Daily activity','Jog, walk','Heart, lungs, mood','Exercise'),
('Balanced Diet','Eat whole foods','Include veggies','Disease prevention','Diet'),
('Adequate Sleep','7-9 hours','Night routine','Improves recovery','Lifestyle'),
('Stress Management','Reduce stress','Meditate 15 min','Reduces anxiety','Mental Health'),
('Hand Hygiene','Wash hands','Use soap 20 sec','Prevents infections','Hygiene'),
('Limit Sugar','Reduce sweets','Choose fruits','Controls weight','Diet'),
('Quit Smoking','Stop tobacco','Use therapy','Reduces heart risk','Lifestyle'),
('Limit Alcohol','Drink less','Follow limits','Protects liver','Lifestyle'),
('Posture Care','Sit properly','Keep screen eye-level','Reduces back pain','Exercise'),
('Screen Time Breaks','Reduce eye strain','20-20-20 rule','Better sleep','Lifestyle'),
('Social Interaction','Stay connected','Talk to people','Boosts mood','Mental Health'),
('Fiber Intake','Eat fiber foods','Include grains','Improves digestion','Diet'),
('Vaccination','Get vaccines','Follow schedule','Prevents diseases','General'),
('Deep Breathing','Relax lungs','Slow inhale/exhale','Reduces stress','Mental Health'),
('Dental Care','Brush & floss','Use fluoride','Prevents gum issues','Hygiene'),
('Healthy Weight','Maintain BMI','Eat balanced','Reduces disease risk','Lifestyle'),
('Good Sleep Hygiene','Consistent schedule','Night habits','Better rest','Lifestyle'),
('Sun Protection','Use sunscreen','SPF 30+','Prevents skin damage','Hygiene'),
('Stay Informed','Learn health info','Read updates','Avoids risks','General');

-- ============================================================
-- INSERT DATA — 20 PREVENTION METHODS
-- ============================================================

INSERT INTO prevention (title,description,prevention_type) VALUES
('Handwashing','Wash often','Hygiene'),
('Healthy Eating','Nutritious diet','Diet'),
('Exercise Regularly','Stay active','Exercise'),
('Avoid Allergens','Reduce exposure','General'),
('Cover When Coughing','Use tissue','Hygiene'),
('Maintain Weight','Healthy BMI','Lifestyle'),
('Limit Sodium','Less salt','Diet'),
('Stress Reduction','Relax daily','Lifestyle'),
('Avoid Smoking','Stay away','Lifestyle'),
('Good Sleep Routine','Consistent sleep','Lifestyle'),
('Vaccinations','Get shots','General'),
('Limit Processed Foods','Avoid junk','Diet'),
('Regular Checkups','See doctor','General'),
('Safe Sun Exposure','Use sunscreen','Lifestyle'),
('Clean Environment','Ventilate space','Hygiene'),
('Manage Conditions','Follow treatment','General'),
('Avoid Alcohol','Reduce use','Lifestyle'),
('Stay Hydrated','Drink water','General'),
('Hygienic Food Prep','Safe cooking','Hygiene'),
('Exercise Breathing','Lung training','Exercise');

-- ============================================================
-- RELATIONSHIP INSERTS
-- Each disease gets 3 symptoms, 3 remedies, 3 tips, 3 prevention
-- ============================================================

-- Format: 
-- (disease_id, symptom/remedy/tip/prevention_id, attributes...)

-- ======= 1. COMMON COLD =======
INSERT INTO disease_symptoms VALUES
(1,1,'3 days','Mild'),
(1,2,'3 days','Mild'),
(1,6,'1 week','Mild');

INSERT INTO disease_remedies VALUES
(1,1,'High'),
(1,2,'Medium'),
(1,4,'High');

INSERT INTO disease_health_tips VALUES
(1,1),(1,6),(1,14);

INSERT INTO disease_prevention VALUES
(1,1,'High'),
(1,5,'High'),
(1,15,'Medium');

-- ======= 2. INFLUENZA =======
INSERT INTO disease_symptoms VALUES
(2,1,'5 days','Moderate'),
(2,2,'1 week','Moderate'),
(2,4,'1 week','Moderate');

INSERT INTO disease_remedies VALUES
(2,2,'High'),
(2,3,'Medium'),
(2,9,'High');

INSERT INTO disease_health_tips VALUES
(2,1),(2,4),(2,17);

INSERT INTO disease_prevention VALUES
(2,1,'High'),
(2,11,'High'),
(2,13,'Medium');

-- ======= 3. MIGRAINE =======
INSERT INTO disease_symptoms VALUES
(3,3,'12 hours','Severe'),
(3,5,'12 hours','Moderate'),
(3,10,'10 min','Mild');

INSERT INTO disease_remedies VALUES
(3,2,'Medium'),
(3,9,'High'),
(3,17,'Medium');

INSERT INTO disease_health_tips VALUES
(3,4),(3,5),(3,15);

INSERT INTO disease_prevention VALUES
(3,8,'Medium'),
(3,10,'High'),
(3,17,'Medium');

-- ======= 4. DIABETES TYPE 2 =======
INSERT INTO disease_symptoms VALUES
(4,4,'Chronic','Moderate'),
(4,16,'Chronic','Moderate'),
(4,17,'Chronic','Moderate');

INSERT INTO disease_remedies VALUES
(4,16,'High'),
(4,18,'Medium'),
(4,17,'Medium');

INSERT INTO disease_health_tips VALUES
(4,1),(4,3),(4,16);

INSERT INTO disease_prevention VALUES
(4,2,'High'),
(4,6,'High'),
(4,12,'Medium');

-- ======= 5. HYPERTENSION =======
INSERT INTO disease_symptoms VALUES
(5,3,'Varies','Moderate'),
(5,9,'Varies','Moderate'),
(5,20,'Varies','Moderate');

INSERT INTO disease_remedies VALUES
(5,15,'High'),
(5,17,'Medium'),
(5,1,'Medium');

INSERT INTO disease_health_tips VALUES
(5,2),(5,6),(5,17);

INSERT INTO disease_prevention VALUES
(5,7,'High'),
(5,6,'High'),
(5,2,'Medium');

-- ======= 6. ASTHMA =======
INSERT INTO disease_symptoms VALUES
(6,8,'Episodic','Moderate'),
(6,15,'Episodic','Moderate'),
(6,2,'Varies','Mild');

INSERT INTO disease_remedies VALUES
(6,4,'High'),
(6,14,'Medium'),
(6,1,'Medium');

INSERT INTO disease_health_tips VALUES
(6,1),(6,2),(6,5);

INSERT INTO disease_prevention VALUES
(6,4,'Medium'),
(6,9,'High'),
(6,15,'Medium');

-- ======= 7. ACID REFLUX =======
INSERT INTO disease_symptoms VALUES
(7,13,'After meals','Mild'),
(7,5,'After meals','Mild'),
(7,18,'Varies','Mild');

INSERT INTO disease_remedies VALUES
(7,7,'High'),
(7,6,'Medium'),
(7,8,'Medium');

INSERT INTO disease_health_tips VALUES
(7,3),(7,13),(7,17);

INSERT INTO disease_prevention VALUES
(7,2,'Medium'),
(7,17,'Medium'),
(7,12,'Medium');

-- ======= 8. ARTHRITIS =======
INSERT INTO disease_symptoms VALUES
(8,11,'Chronic','Moderate'),
(8,4,'Chronic','Moderate'),
(8,18,'Chronic','Moderate');

INSERT INTO disease_remedies VALUES
(8,20,'High'),
(8,3,'Medium'),
(8,17,'Medium');

INSERT INTO disease_health_tips VALUES
(8,2),(8,13),(8,10);

INSERT INTO disease_prevention VALUES
(8,3,'High'),
(8,6,'Medium'),
(8,15,'Medium');

-- ======= 9. INSOMNIA =======
INSERT INTO disease_symptoms VALUES
(9,16,'Chronic','Mild'),
(9,4,'Chronic','Mild'),
(9,17,'Chronic','Mild');

INSERT INTO disease_remedies VALUES
(9,9,'High'),
(9,14,'Medium'),
(9,1,'Medium');

INSERT INTO disease_health_tips VALUES
(9,4),(9,11),(9,18);

INSERT INTO disease_prevention VALUES
(9,10,'High'),
(9,1,'Medium'),
(9,18,'Medium');

-- ======= 10. ANXIETY DISORDER =======
INSERT INTO disease_symptoms VALUES
(10,10,'Varies','Moderate'),
(10,20,'Varies','Moderate'),
(10,4,'Varies','Moderate');

INSERT INTO disease_remedies VALUES
(10,17,'Medium'),
(10,9,'High'),
(10,14,'Medium');

INSERT INTO disease_health_tips VALUES
(10,5),(10,12),(10,15);

INSERT INTO disease_prevention VALUES
(10,8,'High'),
(10,17,'Medium'),
(10,12,'Medium');

-- ======= 11. DEPRESSION =======
INSERT INTO disease_symptoms VALUES
(11,4,'Chronic','Severe'),
(11,10,'Chronic','Moderate'),
(11,16,'Chronic','Severe');

INSERT INTO disease_remedies VALUES
(11,9,'High'),
(11,17,'Medium'),
(11,14,'Medium');

INSERT INTO disease_health_tips VALUES
(11,5),(11,12),(11,4);

INSERT INTO disease_prevention VALUES
(11,8,'High'),
(11,12,'Medium'),
(11,1,'Medium');

-- ======= 12. ECZEMA =======
INSERT INTO disease_symptoms VALUES
(12,12,'Chronic','Mild'),
(12,11,'Varies','Mild'),
(12,18,'Varies','Mild');

INSERT INTO disease_remedies VALUES
(12,20,'High'),
(12,7,'Medium'),
(12,1,'Medium');

INSERT INTO disease_health_tips VALUES
(12,11),(12,19),(12,1);

INSERT INTO disease_prevention VALUES
(12,15,'Medium'),
(12,14,'Medium'),
(12,6,'Medium');

-- ======= 13. ACNE =======
INSERT INTO disease_symptoms VALUES
(13,12,'Chronic','Mild'),
(13,17,'Varies','Mild'),
(13,11,'Varies','Mild');

INSERT INTO disease_remedies VALUES
(13,5,'Medium'),
(13,11,'Low'),
(13,17,'Medium');

INSERT INTO disease_health_tips VALUES
(13,7),(13,8),(13,11);

INSERT INTO disease_prevention VALUES
(13,1,'High'),
(13,12,'Medium'),
(13,15,'Medium');

-- ======= 14. CONSTIPATION =======
INSERT INTO disease_symptoms VALUES
(14,13,'Varies','Mild'),
(14,17,'Varies','Mild'),
(14,18,'Varies','Mild');

INSERT INTO disease_remedies VALUES
(14,18,'High'),
(14,16,'Medium'),
(14,6,'Medium');

INSERT INTO disease_health_tips VALUES
(14,13),(14,1),(14,16);

INSERT INTO disease_prevention VALUES
(14,12,'Medium'),
(14,2,'Medium'),
(14,18,'Medium');

-- ======= 15. DIARRHEA =======
INSERT INTO disease_symptoms VALUES
(15,15,'2 days','Mild'),
(15,6,'2 days','Mild'),
(15,5,'2 days','Mild');

INSERT INTO disease_remedies VALUES
(15,1,'High'),
(15,2,'Medium'),
(15,18,'Medium');

INSERT INTO disease_health_tips VALUES
(15,1),(15,13),(15,16);

INSERT INTO disease_prevention VALUES
(15,19,'High'),
(15,11,'Medium'),
(15,1,'Medium');

-- ======= 16. ALLERGIC RHINITIS =======
INSERT INTO disease_symptoms VALUES
(16,14,'Seasonal','Mild'),
(16,6,'Seasonal','Mild'),
(16,19,'Seasonal','Mild');

INSERT INTO disease_remedies VALUES
(16,4,'Medium'),
(16,1,'Medium'),
(16,14,'Low');

INSERT INTO disease_health_tips VALUES
(16,7),(16,11),(16,17);

INSERT INTO disease_prevention VALUES
(16,9,'High'),
(16,4,'Medium'),
(16,20,'Medium');

-- ======= 17. BRONCHITIS =======
INSERT INTO disease_symptoms VALUES
(17,2,'1 week','Moderate'),
(17,8,'1 week','Moderate'),
(17,15,'1 week','Moderate');

INSERT INTO disease_remedies VALUES
(17,4,'High'),
(17,2,'Medium'),
(17,14,'Medium');

INSERT INTO disease_health_tips VALUES
(17,1),(17,6),(17,7);

INSERT INTO disease_prevention VALUES
(17,14,'High'),
(17,1,'Medium'),
(17,15,'Medium');

-- ======= 18. GASTRITIS =======
INSERT INTO disease_symptoms VALUES
(18,13,'Varies','Moderate'),
(18,5,'Varies','Moderate'),
(18,4,'Varies','Moderate');

INSERT INTO disease_remedies VALUES
(18,7,'High'),
(18,6,'Medium'),
(18,11,'Medium');

INSERT INTO disease_health_tips VALUES
(18,3),(18,16),(18,10);

INSERT INTO disease_prevention VALUES
(18,12,'High'),
(18,11,'Medium'),
(18,10,'Medium');

-- ======= 19. SINUSITIS =======
INSERT INTO disease_symptoms VALUES
(19,19,'Varies','Mild'),
(19,6,'Varies','Mild'),
(19,14,'Varies','Mild');

INSERT INTO disease_remedies VALUES
(19,4,'High'),
(19,1,'Medium'),
(19,2,'Medium');

INSERT INTO disease_health_tips VALUES
(19,11),(19,1),(19,4);

INSERT INTO disease_prevention VALUES
(19,1,'High'),
(19,11,'Medium'),
(19,4,'Medium');

-- ======= 20. ANEMIA =======
INSERT INTO disease_symptoms VALUES
(20,4,'Chronic','Moderate'),
(20,10,'Varies','Moderate'),
(20,17,'Chronic','Moderate');

INSERT INTO disease_remedies VALUES
(20,18,'High'),
(20,15,'Medium'),
(20,13,'Medium');

INSERT INTO disease_health_tips VALUES
(20,3),(20,1),(20,16);

INSERT INTO disease_prevention VALUES
(20,16,'High'),
(20,2,'High'),
(20,3,'Medium'); the symptoms for acne are wrong.. please correct it and send the new code
