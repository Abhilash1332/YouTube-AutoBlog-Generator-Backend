
database :  findinproject


CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255) UNIQUE,
  google_id VARCHAR(255)
);



google login link 
http://localhost:3000/auth/google/callback


//python packages

pip install yt-dlp openai-whisper requests pillow


/api
post
http://localhost:3000/api/video/analyze

{
  "url": "https://www.youtube.com/watch?v=tK4qSZHc9dk"
}



cd findinproject/
  783  python3 -m venv venv
  784  sudo apt install python3.12-venv
  785  python3 -m venv venv
  786  source venv/bin/activate
  787  pip install yt-dlp openai-whisper requests pillow
deactivate


Apr11


source venv/bin/activate
pip install youtube-transcript-api
deactivate

npm install jsonwebtoken


april 13

"transcript_info": {
    "transcript_available": false,
    "message": "Transcripts are disabled for this video"
  },

"transcript_info": {
    "transcript_available": true,
    "language_used": "en",
    "available_languages": [
      {
        "language_code": "en",
        "is_generated": false,
        "is_translatable": true
      },
      {
        "language_code": "en",
        "is_generated": true,
        "is_translatable": true
      }
    ],
    "plain_text": "WELCOME BACK. YOU'RE WATCHING 8NEWS AT 5. I'M ERIC. I'M HEATHER HOPE SWEEPING TARIFFS, CREATING MORE UNCERTAINTY AND CONFUSION AMONG COMMONWEALTH LEADERS. LAST WEEK THE TRUMP ADMINISTRATION SAID IT 10% BASE TARIFF. WELL, NEARLY EVERY COUNTRY AND TONIGHT GREATER RECIPROCAL TAXES WILL 8NEWS REPORTER JAMAAL WILLIAMS JOINING US LIVE IN STUDIO AND SMALL WHICH INDUSTRIES COULD BE IMPACTED THE MOST BY THIS. ERIC, HEATHER THIS MORNING, THE VIRGINIA ECONOMIC DEVELOPMENT PARTNERSHIP PRESENTED DATA SHOWING EXPORTED GOODS LIKE VEHICLES. AND ELECTRICAL MACHINERY COULD FEEL THE EFFECTS OF TARIFFS. THE MOST. WE STILL HAVE A WAYS TO GO BEFORE. REALLY KNOW ALL THE IMPACTS ARE GOING TO BE OUT THERE. THAT WAS THE CONSENSUS FROM TODAY'S INTERNATIONAL TRADE MEETING VIRGINIA ECONOMIC DEVELOPMENT PARTNERSHIP LEADERS DISCUSS POTENTIAL IMPACTS THE TRUMP HAVE ON THE COMMONWEALTH. IT'S CERTAINLY GOING TO CREATE HEADACHES. IT. LIKELY WILL IMMEDIATELY SELF AND PARISH IN PRICE INCREASES GENERALLY IN PAST TIMES WHEN THE TARIFFS WERE THE 10 OR 20% LEVEL, WE WERE SEEING SOME FACTORIES BETWEEN THE PRODUCERS BETWEEN THE MEAN, THE BUYERS HERE IN THE U.S. IMPORTERS TO TRY TO KIND EACH TAKE A LITTLE BIT OFF THAT COSTS ON THEIR SIDE. ACCORDING TO DATA, VIRGINIA'S TOP 3 EXPORTS ARE COLE, SOYBEANS AND INTEGRATED CIRCUITS LIKE MICROCHIPS MINERALS, PLASTICS AND LIKE CANADA, CHINA AND INDIA. HOWEVER, CHINA, MEXICO AND CANADA ARE THE TOP COUNTRIES WERE IMPORTED. GOODS ARE RECEIVED THE MOST. WELL, THERE ARE MANY UNKNOWNS, SENIOR VICE-PRESIDENT STEPHANIE AG SAYS TARIFFS DON'T HAVE TO BE A BAD THING. LONG TERM. THERE COULD BE POSITIVE IMPACTS DOWN THE LINE. I MEAN, OBVIOUSLY THE GOALS, SOME OF OF THE TARIFFS HAVE BEEN TO IMPROVE OPPORTUNITIES FOR MANUFACTURING AND UNITED STATES. WE'RE VERY HOPEFUL THAT THAT IS WHAT WOULD WHAT WOULD END UP COMING FROM THESE IF THE TARIFFS DO STICK THEN THAT THE EDP LEADERS ARE PLANNING TO SEND A LETTER TO GOVERNOR GLENN YOUNGKIN AND THE WHITE HOUSE ABOUT CONCERNS AND UNCERTAINTIES THAT WERE DISCUSSED AS WELL AS LONG-TERM"
  },
  "summary": "New tariffs are causing uncertainty for Virginia businesses. Exported goods like vehicles and machinery could be heavily impacted. While the full effects are unknown, price increases are expected, with potential long-term benefits for US manufacturing. The Virginia Economic Development Partnership plans to address concerns with Governor Youngkin and the White House.\n",
  "blog_article": "## Virginia Businesses Brace for Potential Tariff Impacts\n\nSweeping tariffs announced by the Trump Administration are creating uncertainty for Virginia businesses. As 8NEWS reported, a recent meeting hosted by the Virginia Economic Development Partnership (VEDP) explored the potential consequences for the Commonwealth.\n\nExported goods, particularly vehicles and electrical machinery, could be significantly impacted. While the full extent of the effects remains to be seen, price increases are likely. Experts noted that in the past, producers and importers have attempted to absorb some of the tariff costs to mitigate the impact.\n\nVirginia's top exports include coal, soybeans, and integrated circuits, with Canada, China, and India being major destinations. China, Mexico, and Canada are the primary sources of imported goods.\n\nDespite the concerns, VEDP Senior Vice President Stephanie Agee suggests that tariffs could potentially lead to positive outcomes in the long run, such as increased manufacturing opportunities within the United States. The VEDP plans to communicate their concerns and potential solutions to Governor Glenn Youngkin and the White House. While uncertainty remains, Virginia is preparing to navigate the potential challenges and explore any opportunities that arise.\n"


april 13
cd findinproject/
source venv/bin/activate
pip install python-dotenv
pip install youtube-transcript-api
pip install google-generativeai

check  .env file gemini key present

alter table users add column profile varchar(500) null;

ALTER TABLE users 
  ADD COLUMN created_date DATETIME NULL,
  ADD COLUMN last_login_date DATETIME NULL,
  ADD COLUMN logout_date DATETIME NULL,
  ADD COLUMN active_flag ENUM('yes', 'no') NULL;


logout 

post 
http://localhost:3000/auth/logout
body:{
  "google_id":"101680475605898209609" // extract this from token or 
}


