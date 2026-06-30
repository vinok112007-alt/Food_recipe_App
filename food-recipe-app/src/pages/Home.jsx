
import { useEffect, useState } from "react";



import cholaBhature from "./chola-bhature.png";
import gulabJamun from "./gulab-jamun.png";
import roganJosh from "./roganjosh.png";
import paniPuri from "./PaniPuri.jpg";
import alooParatha from "./parata.png";
import samosa from "./samosa.png";
import Lassi from "./Lassi.png";
import butterChicken from "./butterchicken.png";
import vegetablePulao from "./pulao.png";
import idly from"./idly.png";
import dosa from "./dosa.png";
import masaladosa from"./masaladosa.png";
import pongal from "./pongal.png";
import poori from "./poori.png";
import upma from "./upma.png";
import semiyaa from "./samiya.png";
import Appam from "./Appam.png";
import idiyappam from "./idiyappam.png";
import puttu from "./puttu.png";
import vada from "./vada.png";
import chappathi from "./chappathi.png";
import omlette from "./Breadomelette.png";
import sandwich from "./sandwich.png";
import cornflakes from "./cornflakes.png";
import oats from "./oats.png";
import dal from "./dal.png";
import fish from "./fish.png";
import sambar from "./sambar.png";
import lemon from "./lemon.png";
import tomato from "./tomato.png";
import pulli from "./pulli.png";
import curd from "./curd.png";
import coconut from "./coconut.png";
import egg from "./egg.png";
import mushroom from "./mushroom.png";
import paneer from "./paneer.png";
import meal from "./meal.png";

import jalebi from "./jalebi.png";
import rasgulla from "./rasgulla.png";
import mysorepak from "./mysore-pak.jpg";
import laddu from "./laddu.png";
import kajuKatli from "./kaju-katli.png";
import badamHalwa from "./badam-halwa.png";
import kesari from "./kesari.png";
import paalPayasam from "./paal-payasam.png";
import carrotHalwa from "./carrot-halwa.jpg";
import cheeseball from "./cheeseball.png";
import popcorn from "./popcorn.png";
import bananachips from "./bananachips.png";
import eggpuffs from "./eggpuffs.png";
import vegpuffs from "./vegpuffs.png";
import murukku from "./murukku.png";
import cutlets from "./cutlets.png";
import fries from"./fries.png";
import vegroll from"./vegroll.png";
import vadapav from "./vadapav.png";
import bhel from "./bhel.png";
import pakora from "./pakora.png";



import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../services/firebase";

const recipeData = [
  {
    id: 1,
    title: "Chicken Biryani",
    image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0",
    category:"Lunch",
  
  instructions: [
  "Wash 2 cups of basmati rice and soak for 30 minutes.",
  "Marinate 500g chicken with curd, chilli powder, turmeric powder, ginger-garlic paste and salt for 1 hour.",
  "Heat oil in a pan and fry sliced onions until golden brown.",
  "Add tomatoes, mint leaves, coriander leaves and biryani masala. Cook well.",
  "Add the marinated chicken and cook until tender.",
  "Cook the soaked rice until 70% done.",
  "Layer the rice over the chicken masala.",
  "Sprinkle fried onions, mint leaves and coriander leaves on top.",
  "Close the lid and cook on low flame for 20 minutes.",
  "Serve hot with raita."
]
},
  
  {
    id: 2,
    title: "Masala Dosa",
    image: "https://images.unsplash.com/photo-1630383249896-424e482df921",
    category:"Breakfast",
    instructions: [
  "Soak 2 cups of rice and 1 cup of urad dal separately for 6–8 hours.",
  "Grind them into a smooth batter and mix well.",
  "Add salt and ferment the batter overnight (8–12 hours).",
  "Heat oil in a pan and add mustard seeds, curry leaves, green chilli, and onions.",
  "Add boiled and mashed potatoes with turmeric, salt, and a pinch of chilli powder.",
  "Cook the potato mixture well and keep it aside (this is the masala filling).",
  "Heat a dosa pan and pour a ladle of batter.",
  "Spread it thin in circular motion to form a dosa.",
  "Drizzle oil or ghee around the edges and cook until golden and crispy.",
  "Place the potato masala filling in the center of the dosa.",
  "Fold the dosa and serve hot with chutney and sambar."

    ]
      
  },
  {
    id: 3,
    title: "Paneer Butter Masala",
    category:"Lunch",
    image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8",
    instructions:[
       "Heat butter and a little oil in a pan.",
  "Add onions, tomatoes, garlic, ginger, and cashews and sauté well.",
  "Cook until tomatoes become soft and mixture is well cooked.",
  "Let it cool and grind into a smooth paste.",
  "Heat butter again in a pan and pour the paste.",
  "Cook the gravy for a few minutes until oil separates.",
  "Add chilli powder, turmeric, garam masala, and salt.",
  "Add a little water or cream to adjust consistency.",
  "Add paneer cubes and mix gently.",
  "Cook for 5–7 minutes on low flame.",
  "Add fresh cream and crushed kasuri methi on top.",
  "Serve hot with roti, naan, or rice."

    ]
  },
  {
    id: 4,
    title: "Chole Bhature",
    
    
    image: cholaBhature,
    category:"Breaksfast",
    instructions:[
      "Soak 1.5 cups of chickpeas overnight for 8–10 hours.",
  "Pressure cook chickpeas with salt, tea bag (optional for color), and water until soft.",
  "Heat oil in a pan and add cumin seeds, onions, ginger-garlic paste, and green chillies.",
  "Add tomatoes and cook until soft and oil separates.",
  "Add turmeric, chilli powder, coriander powder, chole masala, and salt.",
  "Add cooked chickpeas and mix well.",
  "Simmer for 10–15 minutes until gravy thickens.",
  "Finish with garam masala and chopped coriander leaves.",
  "For bhature, mix maida, a little semolina, curd, salt, and water to form dough.",
  "Rest the dough for 2–3 hours.",
  "Roll small balls into flat circles.",
  "Deep fry in hot oil until bhature puffs up and turns golden.",
  "Serve hot chole with bhature and onion slices."

    ]
  },
  {
    id: 5,
    title: "Gulab Jamun",
    image: gulabJamun,
    category:"Sweet",
    instructions:[
      "Take milk powder, maida, and baking soda in a bowl.",
  "Add a little ghee and mix well.",
  "Add milk slowly and make a soft dough.",
  "Let the dough rest for 10–15 minutes.",
  "Make small smooth balls without cracks.",
  "Heat oil or ghee on low flame.",
  "Fry the balls slowly until they turn golden brown.",
  "Do not use high flame or outer will burn and inner will stay raw.",
  "In another pan, boil sugar and water to make sugar syrup.",
  "Add cardamom powder and a few drops of rose water to the syrup.",
  "Soak fried gulab jamun in warm sugar syrup for at least 2 hours.",
  "Serve soft and juicy gulab jamun."


    ]
  },
  {
    id: 6,
    title: "Rogan Josh",
    image: roganJosh,
    category:"Lunch",
    instructions:[
      "Clean and wash 500g mutton pieces thoroughly.",
  "Marinate mutton with curd, red chilli powder, turmeric, ginger-garlic paste, and salt for 1–2 hours.",
  "Heat oil or ghee in a heavy pan.",
  "Add whole spices like bay leaf, cardamom, cloves, cinnamon, and cumin seeds.",
  "Add sliced onions and sauté until golden brown.",
  "Add ginger-garlic paste and cook until raw smell goes away.",
  "Add tomato puree and cook until oil separates.",
  "Add Kashmiri chilli powder, coriander powder, fennel powder, and salt.",
  "Add the marinated mutton and mix well.",
  "Cook on medium flame until mutton is browned.",
  "Add water, cover, and slow cook until mutton becomes tender.",
  "Finish with garam masala and a little crushed dry ginger powder.",
  "Garnish with coriander leaves and serve hot with rice or naan."

    ]
  },
  {
    id: 7,
    title: "Pani Puri",
    image: paniPuri,
    category:"Snacks",
    instructions:[
      "Prepare puris or buy ready-made puris from store.",
  "Boil and mash potatoes, then mix with salt and a little chilli powder.",
  "Soak tamarind in water and extract pulp for tangy taste.",
  "Grind mint leaves, coriander leaves, green chilli, and ginger.",
  "Mix the ground paste with tamarind water.",
  "Add black salt, roasted cumin powder, and regular salt to the pani.",
  "Chill the pani in the fridge for better taste.",
  "Make small holes in puris carefully.",
  "Fill puris with potato stuffing.",
  "Dip or pour the spicy pani inside.",
  "Eat immediately before puris become soggy."
    ]
  },
  {
    id: 8,
    title: "Aloo Paratha",
    image: alooParatha,
    category:"Breakfast",
    instructions:[
       "Boil 3–4 potatoes and peel them.",
  "Mash the potatoes well without lumps.",
  "Add chopped green chilli, coriander leaves, salt, chilli powder, and garam masala.",
  "Mix everything well to make the potato stuffing.",
  "Prepare dough using wheat flour, water, and a pinch of salt.",
  "Rest the dough for 15–20 minutes.",
  "Take a small dough ball and roll it slightly.",
  "Place potato stuffing in the center and close it properly.",
  "Roll it again gently into a flat paratha without breaking it.",
  "Heat a tawa and cook the paratha on both sides.",
  "Apply ghee or oil and cook until golden brown spots appear.",
  "Serve hot with curd, butter, or pickle."

    ]
    
  },
  {
    id: 9,
    title: "Samosa",
    image: samosa,
    category:"Snacks",
    instructions:[
       "Prepare dough using maida, salt, oil, and water.",
  "Knead a tight dough and let it rest for 20–30 minutes.",
  "Boil potatoes and peas, then mash them slightly.",
  "Heat oil in a pan and add cumin seeds, ginger, and green chillies.",
  "Add mashed potatoes, peas, salt, chilli powder, turmeric, and garam masala.",
  "Cook the filling until dry and well mixed, then let it cool.",
  "Divide dough into small balls and roll into oval shapes.",
  "Cut each oval into half and form a cone shape.",
  "Fill the cone with potato mixture and seal the edges properly.",
  "Deep fry samosas on medium flame until golden brown and crispy.",
  "Serve hot with chutney or ketchup."

    ]
     
  },
  {
    id: 10,
    title: "Lassi",
    image: Lassi,
    category:"Juices",
    instructions:[ "Take 1 cup of fresh thick curd.",
  "Add 2 to 3 tablespoons of sugar.",
  "Pour 1/2 cup of cold water or milk if you want it lighter.",
  "Blend or whisk until smooth and frothy.",
  "Check consistency and adjust with curd or water if needed.",
  "Add ice cubes for a chilled lassi (optional).",
  "Pour into a glass and serve immediately."]
  },
  {
    id: 11,
    title: "Butter Chicken",
    image: butterChicken,
    category:"Lunch",
  
    instructions:[
       "Clean and cut 500g chicken into pieces.",
  "Marinate chicken with curd, chilli powder, turmeric, ginger-garlic paste, lemon juice, and salt for 1–2 hours.",
  "Grill or pan-fry the marinated chicken until slightly cooked and browned.",
  "Heat butter in a pan and add onions, tomatoes, ginger, garlic, and cashews.",
  "Cook until tomatoes become soft and mixture is well cooked.",
  "Let it cool and blend into a smooth paste.",
  "In a pan, add butter and pour the blended gravy.",
  "Cook until oil or butter starts separating.",
  "Add chilli powder, garam masala, and salt.",
  "Add a little water or cream to adjust consistency.",
  "Add the cooked chicken pieces and mix well.",
  "Simmer for 8–10 minutes on low flame.",
  "Add fresh cream and crushed kasuri methi on top.",
  "Serve hot with naan, roti, or rice."
    ]
  },
  {
    id: 12,
    title: "Vegetable Pulao",
    image: vegetablePulao ,
    instructions:[
  
  "Wash 1.5 cups of basmati rice and soak it for 20–30 minutes.",
  "Heat oil or ghee in a pressure cooker or pan.",
  "Add cumin seeds, bay leaf, cloves, cinnamon, and cardamom.",
  "Add sliced onions and sauté until golden brown.",
  "Add ginger-garlic paste and cook until raw smell disappears.",
  "Add chopped vegetables like carrot, beans, peas, and potatoes.",
  "Add salt, turmeric, and biryani or pulao masala.",
  "Mix well and sauté for a few minutes.",
  "Add soaked rice and gently mix without breaking grains.",
  "Pour water (usually 2 cups water for 1 cup rice ratio depending on rice).",
  "Close lid and cook until rice is fully done and fluffy.",
  "Let it rest for 5 minutes, then fluff with a fork.",
  "Serve hot with raita or pickle."
]

    
  },
  


    
    
  {
    id: 13,
    title: "Idli",
    image: idly,
    instructions: [
      "Wash and soak 2 cups idli rice and 1/2 cup urad dal separately for 4–6 hours.",
      "Grind urad dal into a smooth batter.",
      "Grind rice into a slightly coarse batter.",
      "Mix both batters with salt.",
      "Allow the batter to ferment overnight.",
      "Grease idli molds lightly with oil.",
      "Pour batter into the molds.",
      "Steam for 10–12 minutes until cooked.",
      "Let cool for a minute before removing.",
      "Serve hot with chutney and sambar."
    ]
  },

  {
    id: 14,
    title: "Dosa",
    image: dosa,
    instructions: [
      "Prepare fermented dosa batter using rice and urad dal.",
      "Heat a dosa tawa on medium flame.",
      "Pour a ladle of batter in the center.",
      "Spread it in a circular motion.",
      "Drizzle oil around the edges.",
      "Cook until golden brown.",
      "Flip if desired and cook briefly.",
      "Fold the dosa.",
      "Remove from the tawa.",
      "Serve hot with chutney and sambar."
    ]
  },

  {
    id: 15,
    title: "Masala Dosa",
    image: masaladosa ,
    instructions: [
      "Prepare dosa batter and potato masala separately.",
      "Heat a dosa tawa and spread the batter thinly.",
      "Drizzle oil around the dosa.",
      "Cook until crisp and golden.",
      "Place potato masala in the center.",
      "Fold the dosa over the filling.",
      "Cook for another minute.",
      "Remove carefully from the tawa.",
      "Serve hot with chutney and sambar."
    ]
  },
  {
   id: 16,
    title: "Pongal",
    image: pongal ,
    category:"Breakfast",
    
      instructions: [
  "Wash 1 cup of raw rice and 1/4 cup of moong dal (split yellow lentils).",
  "Dry roast the moong dal for 2–3 minutes until a pleasant aroma comes.",
  "Rinse the rice and roasted dal together with water.",
  "Add the rice and dal mixture to a pressure cooker.",
  "Pour 4–5 cups of water and add salt as needed.",
  "Pressure cook for 4–5 whistles until the rice and dal become soft and mushy.",
  "Heat 2 tablespoons of ghee in a small pan.",
  "Add black pepper, cumin seeds, grated ginger, and cashew nuts.",
  "Sauté until the cashews turn golden brown.",
  "Pour the tempering over the cooked rice and dal mixture.",
  "Mix everything well until smooth and creamy.",
  "Add a little more ghee if desired for extra flavor.",
  "Serve hot with coconut chutney, sambar, or gothsu."
]
  },

  

  {
    id: 17,
    title: "Poori Masala",
    image: poori,
    category:"Breakfast",
    instructions: [
      "Prepare dough using wheat flour, salt, and water.",
      "Knead into a smooth dough.",
      "Rest the dough for 20 minutes.",
      "Roll into small circles.",
      "Deep fry in hot oil until puffed.",
      "Prepare potato masala separately.",
      "Cook boiled potatoes with onions and spices.",
      "Serve hot pooris with potato masala."
    ]
  },

  {
    id: 18,
    title: "Upma",
    image:upma ,
    category:"Breakfast",
    instructions: [
      "Dry roast rava until aromatic.",
      "Heat oil in a pan.",
      "Add mustard seeds, curry leaves, and green chilies.",
      "Add chopped onions and sauté.",
      "Pour water and add salt.",
      "Bring water to a boil.",
      "Slowly add roasted rava while stirring.",
      "Cook until water is absorbed.",
      "Mix well and fluff gently.",
      "Serve hot."
    ]
  },

  {
    id: 19,
    title: "semiyaa",
    image: semiyaa,
    category:"Breakfast",
    instructions: [
      "Roast rava until light golden.",
      "Heat oil and add mustard seeds.",
      "Add urad dal and curry leaves.",
      "Add onions and green chilies.",
      "Pour water and add salt.",
      "Bring to a rolling boil.",
      "Slowly add rava while stirring.",
      "Cook until soft and fluffy.",
      "Garnish with coriander leaves.",
      "Serve hot."
    ]
  },

  {
    id: 20,
    title: "Appam",
    image: Appam,
    category:"Breakfast",
    instructions: [
      "Prepare fermented appam batter.",
      "Heat an appam pan.",
      "Pour a ladle of batter.",
      "Swirl the pan to spread the batter.",
      "Cover with a lid.",
      "Cook until edges become crisp.",
      "Center should remain soft.",
      "Remove carefully.",
      "Serve hot with coconut milk or stew."
    ]
  },

  {
    id: 21,
    title: "Idiyappam",
    image: idiyappam,
    category:"Breakfast",
    instructions: [
      "Prepare rice flour dough using hot water.",
      "Knead until smooth.",
      "Fill the dough into an idiyappam press.",
      "Press into idiyappam molds.",
      "Steam for 8–10 minutes.",
      "Allow to cool slightly.",
      "Remove carefully from molds.",
      "Serve with coconut milk or kurma."
    ]
  },

  {
    id: 22,
    title: "Puttu",
    image: puttu,
    category:"Breakfast",
    instructions: [
      "Mix rice flour with water until crumbly.",
      "Add a pinch of salt.",
      "Layer coconut and flour mixture in a puttu maker.",
      "Steam for 8–10 minutes.",
      "Allow it to cook completely.",
      "Remove carefully.",
      "Serve hot with banana or kadala curry."
    ]
  },

  {
    id: 23,
    title: "Vada",
    image:vada ,
    category:"Breakfast",
    instructions: [
      "Soak urad dal for 4 hours.",
      "Grind into a thick batter.",
      "Add salt, onions, curry leaves, and pepper.",
      "Mix well.",
      "Heat oil for deep frying.",
      "Shape the batter into vadas.",
      "Fry until golden brown.",
      "Drain excess oil.",
      "Serve hot with chutney and sambar."
    ]
  },

  {
    id: 24,
    title: "Chapati",
    image: chappathi,
    category:"Breakfast",
    instructions: [
      "Mix wheat flour, salt, and water.",
      "Knead into a soft dough.",
      "Rest for 20 minutes.",
      "Divide into small balls.",
      "Roll into thin circles.",
      "Cook on a hot tawa.",
      "Flip and cook both sides.",
      "Apply ghee if desired.",
      "Serve hot with curry."
    ]
  },

  {
    id: 25,
    title: "Bread Omelette",
    image: omlette,
    category:"Breakfast",
    instructions: [
      "Beat eggs with salt and pepper.",
      "Add chopped onions and coriander.",
      "Heat oil on a pan.",
      "Pour the egg mixture.",
      "Place bread slices over the omelette.",
      "Cook until set.",
      "Flip and cook the other side.",
      "Serve hot with sauce."
    ]
  },

  {
    id: 26,
    title: "Sandwich",
    image:sandwich ,
    category:"Breakfast",
    instructions: [
      "Take bread slices.",
      "Spread butter or mayonnaise.",
      "Add vegetables like cucumber and tomato.",
      "Season with salt and pepper.",
      "Cover with another bread slice.",
      "Toast if desired.",
      "Cut into halves.",
      "Serve immediately."
    ]
  },

  {
    id: 27,
    title: "Cornflakes",
    image: cornflakes,
    category:"Breakfast",
    instructions: [
      "Take a serving bowl.",
      "Add cornflakes.",
      "Pour chilled or warm milk.",
      "Add sugar or honey if desired.",
      "Top with fruits or nuts.",
      "Mix gently.",
      "Serve immediately."
    ]
  },

  {
    id: 28,
    title: "Oats",
    image: oats,
    category:"Breakfast",
    instructions: [
      "Boil milk or water in a saucepan.",
      "Add oats and stir well.",
      "Cook for 5–7 minutes.",
      "Stir occasionally to avoid lumps.",
      "Add sugar, honey, or fruits.",
      "Cook until creamy.",
      "Serve warm."
    ]
  },
  {
  "id": 29,
  "title": "Sambar Rice",
  "image": sambar,
  "category": "Lunch",
  "instructions": [
    "Cook rice until soft and keep aside.",
    "Cook toor dal until mushy.",
    "Boil mixed vegetables like carrot, drumstick, and brinjal.",
    "Add tamarind extract to the vegetables and boil.",
    "Add sambar powder and salt.",
    "Mix cooked dal and cook for 10 minutes.",
    "Add cooked rice and mix well.",
    "Prepare tempering with mustard seeds, curry leaves, and dry red chilies.",
    "Pour the tempering over the rice.",
    "Serve hot with papad."
  ]
},
  {
  "id": 30,
  "title": "South Indian Full Meals",
  "image": meal,
  "category": "Lunch",
  "instructions": [
    "Cook steamed rice and keep hot.",
    "Prepare sambar, rasam, and curd.",
    "Make vegetable poriyal and kootu.",
    "Prepare appalam and pickle.",
    "Serve rice on a banana leaf or plate.",
    "Serve sambar as the first course.",
    "Follow with rasam rice.",
    "Serve curd rice at the end.",
    "Add side dishes around the rice.",
    "Enjoy a complete traditional meal."
  ]
},


{
  "id": 31,
  "title": "Mushroom Biryani",
  "image": mushroom,
  "category": "Lunch",
  "instructions": [
    "Wash and soak basmati rice for 20 minutes.",
    "Clean and slice mushrooms.",
    "Heat oil and sauté onions until golden.",
    "Add ginger garlic paste and cook.",
    "Add tomatoes and biryani masala.",
    "Add mushrooms and cook for 5 minutes.",
    "Pour water and bring to a boil.",
    "Add soaked rice and salt.",
    "Cook until rice is fluffy.",
    "Serve hot with raita."
  ]
},
{
  "id": 32,
  "title": "Paneer Biryani",
  "image": paneer,
  "category": "Lunch",
  "instructions": [
    "Soak basmati rice for 20 minutes.",
    "Cut paneer into cubes.",
    "Heat oil and sauté onions.",
    "Add ginger garlic paste and tomatoes.",
    "Mix in biryani masala.",
    "Add paneer cubes and cook gently.",
    "Pour water and bring to a boil.",
    "Add rice and salt.",
    "Cook until done.",
    "Serve with onion raita."
  ]
},
{
  "id": 33,
  "title": "Fish Curry Rice",
  "image": fish,
  "category": "Lunch",
  "instructions": [
    "Cook rice and keep aside.",
    "Clean fish pieces thoroughly.",
    "Prepare tamarind extract.",
    "Heat oil and sauté onions and tomatoes.",
    "Add chili powder, coriander powder, and turmeric.",
    "Pour tamarind extract and boil.",
    "Add fish pieces carefully.",
    "Cook until fish is tender.",
    "Serve hot fish curry over rice.",
    "Enjoy immediately."
  ]
},
{
  "id": 34,
  "title": "Dal",
  "image": dal,
  "category": "Lunch",
  "instructions": [
    "Cook rice until soft.",
    "Pressure cook toor dal until mushy.",
    "Mash the cooked dal.",
    "Heat ghee in a pan.",
    "Add cumin seeds and garlic.",
    "Pour in the cooked dal.",
    "Add turmeric and salt.",
    "Simmer for 5 minutes.",
    "Serve hot dal over rice.",
    "Garnish with coriander leaves."
  ]
},
{
  "id": 35,
  "title": "LemonRice" ,
  "image": lemon,
  "category": "Lunch",
  "instructions": [
    "Cook rice and let it cool completely.",
    "Heat oil in a pan.",
    "Add mustard seeds, urad dal, chana dal, peanuts, and curry leaves.",
    "Fry until golden.",
    "Add green chilies and turmeric powder.",
    "Mix well and switch off the flame.",
    "Add fresh lemon juice.",
    "Mix the seasoning with cooked rice.",
    "Add salt and combine gently.",
    "Serve with pickle or chips."
  ]
},
{
  "id": 36,
  "title": "Tamarind Rice (Puliyodarai)",
  "image": pulli,
  "category": "Lunch",
  "instructions": [
    "Cook rice and spread it on a plate.",
    "Soak tamarind in warm water and extract juice.",
    "Heat oil and add mustard seeds, peanuts, and curry leaves.",
    "Add tamarind extract and salt.",
    "Cook until thick.",
    "Add turmeric and puliyodarai powder.",
    "Cook until oil separates.",
    "Mix the paste with rice.",
    "Combine thoroughly.",
    "Serve after resting for 15 minutes."
  ]
},
{
  "id": 37,
  "title": "Curd Rice",
  "image": curd,
  "category": "Lunch",
  "instructions": [
    "Cook rice until soft.",
    "Mash the rice slightly.",
    "Add milk and mix.",
    "Add fresh curd and salt.",
    "Prepare tempering with mustard seeds, curry leaves, and green chilies.",
    "Add grated ginger.",
    "Pour the tempering over the rice.",
    "Mix well.",
    "Garnish with coriander leaves and pomegranate seeds.",
    "Serve chilled."
  ]
},
{
  "id": 38,
  "title": "Tomato Rice",
  "image": tomato,
  "category": "Lunch",
  "instructions": [
    "Cook rice and keep aside.",
    "Heat oil and add mustard seeds and cinnamon.",
    "Add onions and sauté.",
    "Add chopped tomatoes and cook until soft.",
    "Add turmeric, chili powder, and salt.",
    "Cook until oil separates.",
    "Add cooked rice.",
    "Mix well.",
    "Garnish with coriander leaves.",
    "Serve hot."
  ]
},
{
  "id": 39,
  "title": "Coconut Rice",
  "image": coconut,
  "category": "Lunch",
  "instructions": [
    "Cook rice and allow it to cool.",
    "Heat oil and add mustard seeds.",
    "Add urad dal, chana dal, and curry leaves.",
    "Fry until golden.",
    "Add grated coconut.",
    "Sauté for 2 minutes.",
    "Add salt.",
    "Mix with cooked rice.",
    "Combine gently.",
    "Serve fresh."
  ]
},
{
  "id": 40,
  "title": "Egg Biryani",
  "image": egg,
  "category": "Lunch",
  "instructions": [
    "Boil eggs and keep aside.",
    "Heat oil and sauté onions and tomatoes.",
    "Add ginger garlic paste.",
    "Add biryani masala and mint leaves.",
    "Add water and bring to a boil.",
    "Add soaked basmati rice.",
    "Cook until rice is done.",
    "Add boiled eggs.",
    "Mix gently.",
    "Serve hot with raita."
  ]
},


{
  id: 41,
  title: "Jalebi",
  image: jalebi,
  category: "Sweet",
  instructions: [
    "Prepare a smooth batter using flour and curd.",
    "Ferment the batter for several hours.",
    "Prepare sugar syrup with saffron and cardamom.",
    "Pour batter into a piping bag.",
    "Pipe spiral shapes into hot oil.",
    "Fry until crisp and golden.",
    "Dip immediately into sugar syrup.",
    "Serve hot."
  ]
},

{
  id: 42,
  title: "Rasgulla",
  image: rasgulla,
  category: "Sweet",
  instructions: [
    "Boil milk and curdle it with lemon juice.",
    "Strain and wash the chenna.",
    "Knead until smooth.",
    "Shape into small balls.",
    "Prepare light sugar syrup.",
    "Cook the balls in boiling syrup.",
    "Allow them to absorb the syrup.",
    "Serve chilled."
  ]
},

{
  id: 43,
  title: "Mysore Pak",
  image: mysorepak,



  category: "Sweet",
  instructions: [
    "Heat ghee in a pan.",
    "Prepare sugar syrup to one-string consistency.",
    "Add gram flour gradually.",
    "Mix continuously without lumps.",
    "Pour hot ghee little by little.",
    "Cook until frothy.",
    "Transfer to a greased tray.",
    "Cool and cut into pieces."
  ]
},

{
  id: 44,
  title: "Laddu",
  image: laddu,
  category: "Sweet",
  instructions: [
    "Prepare boondi using gram flour batter.",
    "Fry the boondi until cooked.",
    "Prepare sugar syrup.",
    "Mix boondi with syrup and cardamom.",
    "Allow the mixture to cool slightly.",
    "Shape into round laddus.",
    "Garnish with nuts.",
    "Serve."
  ]
},

{
  id: 45,
  title: "Kaju Katli",
  image: kajuKatli,
  category: "Sweet",
  instructions: [
    "Grind cashews into a fine powder.",
    "Prepare sugar syrup.",
    "Mix cashew powder into the syrup.",
    "Cook until a soft dough forms.",
    "Roll between butter papers.",
    "Flatten evenly.",
    "Cut into diamond shapes.",
    "Serve after cooling."
  ]
},

{
  id: 46,
  title: "Badam Halwa",
  image: badamHalwa,
  category: "Sweet",
  instructions: [
    "Soak almonds and remove the skin.",
    "Grind into a smooth paste.",
    "Heat ghee in a pan.",
    "Cook the almond paste.",
    "Add sugar and mix well.",
    "Cook until thick and glossy.",
    "Add cardamom powder.",
    "Serve warm."
  ]
},

{
  id: 47,
  title: "Kesari",
  image: kesari,
  category: "Sweet",
  instructions: [
    "Roast rava in ghee.",
    "Boil water separately.",
    "Add roasted rava to boiling water.",
    "Cook until soft.",
    "Add sugar and saffron color.",
    "Mix well until thick.",
    "Garnish with cashews and raisins.",
    "Serve hot."
  ]
},

{
  id: 48,
  title: "Paal Payasam",
  image: paalPayasam,
  category: "Sweet",
  instructions: [
    "Boil milk in a heavy-bottomed pan.",
    "Add washed rice.",
    "Cook on low flame until soft.",
    "Add sugar and mix well.",
    "Simmer until creamy.",
    "Add cardamom powder.",
    "Garnish with nuts.",
    "Serve warm or chilled."
  ]
},

{
  id: 49,
  title: "Carrot Halwa",
  image: carrotHalwa,
  category: "Sweet",
  instructions: [
    "Grate fresh carrots.",
    "Cook carrots in milk until soft.",
    "Add sugar and mix well.",
    "Cook until moisture reduces.",
    "Add ghee gradually.",
    "Mix until glossy.",
    "Garnish with cashews and raisins.",
    "Serve warm."
  ]
},
{
  id: 50,
  title: "Bhel Puri",
  image: bhel,
  category: "Snacks",
  instructions: [
    "Take puffed rice in a bowl.",
    "Add chopped onions and tomatoes.",
    "Mix in green and tamarind chutneys.",
    "Add boiled potatoes.",
    "Sprinkle chaat masala.",
    "Mix everything well.",
    "Top with sev and coriander.",
    "Serve immediately."
  ]
},
{
  id: 51,
  title: "Pakora",
  image: pakora,
  category: "Snacks",
  instructions: [
    "Slice onions or vegetables.",
    "Prepare a gram flour batter.",
    "Add spices to the batter.",
    "Mix vegetables with batter.",
    "Heat oil in a pan.",
    "Drop small portions into hot oil.",
    "Fry until crispy and golden.",
    "Serve with chutney."
  ]
},
{
  id: 52,
  title: "Vada Pav",
  image: vadapav,
  category: "Snacks",
  instructions: [
    "Prepare spiced potato balls.",
    "Coat them in gram flour batter.",
    "Deep fry until golden.",
    "Slice pav buns in half.",
    "Spread chutneys inside.",
    "Place the vada in the bun.",
    "Add fried green chili if desired.",
    "Serve hot."
  ]
},
{
  id: 53,
  title: "Spring Roll",
  image: vegroll,
    category: "Snacks",
  instructions: [
    "Prepare a vegetable filling.",
    "Cook vegetables with seasonings.",
    "Place filling on spring roll sheets.",
    "Roll tightly and seal edges.",
    "Heat oil for frying.",
    "Deep fry until golden brown.",
    "Drain excess oil.",
    "Serve with sauce."
  ]
},
{
  id: 54,
  title: "French Fries",
  image: fries,
  category: "Snacks",
  instructions: [
    "Peel and cut potatoes into strips.",
    "Wash and dry thoroughly.",
    "Heat oil in a deep pan.",
    "Fry potatoes until soft.",
    "Remove and cool slightly.",
    "Fry again until crispy.",
    "Sprinkle salt and seasonings.",
    "Serve hot."
  ]
},
{
  id: 55,
  title: "Cutlet",
  image: cutlets,
  category: "Snacks",
  instructions: [
    "Mash boiled potatoes.",
    "Add vegetables and spices.",
    "Shape into round patties.",
    "Coat with breadcrumbs.",
    "Heat oil in a pan.",
    "Shallow fry until golden.",
    "Flip and cook both sides.",
    "Serve with ketchup."
  ]
},
{
  id: 56,
  title: "Murukku",
  image: murukku,
  category: "Snacks",
  instructions: [
    "Prepare rice flour dough.",
    "Add butter and spices.",
    "Mix into a smooth dough.",
    "Fill the murukku press.",
    "Shape onto parchment paper.",
    "Heat oil for frying.",
    "Fry until crisp and golden.",
    "Cool and store in an airtight container."
  ]
},
{
  id: 57,
  title: "Egg Puffs",
  image: eggpuffs,
  category: "Snacks",
  instructions: [
    "Boil eggs and cut in half.",
    "Prepare spiced onion masala.",
    "Place masala on puff pastry.",
    "Add egg halves.",
    "Fold and seal the pastry.",
    "Bake until golden brown.",
    "Cool slightly.",
    "Serve warm."
  ]
},
{
  id: 58,
  title: "Veg Sandwich",
  image: vegpuffs,
  category: "Snacks",
  instructions: [
    "Butter the bread slices.",
    "Place sliced vegetables inside.",
    "Sprinkle pepper and salt.",
    "Add chutney if desired.",
    "Cover with another slice.",
    "Toast lightly.",
    "Cut into halves.",
    "Serve fresh."
  ]
},
{
  id: 59,
  title: "Popcorn",
  image: popcorn,
  category: "Snacks",
  instructions: [
    "Heat oil in a pan.",
    "Add popcorn kernels.",
    "Cover with a lid.",
    "Allow kernels to pop.",
    "Shake occasionally.",
    "Remove from heat.",
    "Add butter and salt.",
    "Serve immediately."
  ]
},
{
  id: 60,
  title: "Banana Chips",
  image: bananachips,
  category: "Snacks",
  instructions: [
    "Peel raw bananas.",
    "Slice into thin rounds.",
    "Heat oil in a pan.",
    "Fry until crispy.",
    "Drain excess oil.",
    "Sprinkle salt.",
    "Cool completely.",
    "Store in an airtight container."
  ]
},
{
  id: 61,
  title: "Cheese Balls",
  image: cheeseball,
  category: "Snacks",
  instructions: [
    "Mix mashed potatoes and cheese.",
    "Shape into small balls.",
    "Coat with breadcrumbs.",
    "Heat oil for frying.",
    "Deep fry until golden.",
    "Drain excess oil.",
    "Serve with ketchup.",
    "Enjoy hot."
  ]
}



];

      

    
  
  




function Home() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [darkMode, setDarkMode] = useState(false);
   //const [recipes, setRecipes] = useState([]);
  const navigate = useNavigate();
  

/*useEffect(() => {
  fetch("http://localhost:3000/recipes ")
    .then((response) => response.json())
    .then((data) => {
      setRecipes(data);
    })
    .catch((err) => {
      console.log(err);
    });
}, []);*/

  /*const filteredRecipes = recipeData.filter((recipe) =>
    recipe.title.toLowerCase().includes(search.toLowerCase())
  );*/
  /*const filteredRecipes = recipeData.filter((recipe) => {
  const matchesSearch = recipe.title
    .toLowerCase()
    .includes(search.toLowerCase());

  const matchesCategory =
    category === "All" ||
    recipe.title.toLowerCase().includes(category.toLowerCase());

  return matchesSearch && matchesCategory;
});*/

const filteredRecipes = recipeData.filter((recipe) => {
  const matchesSearch = recipe.title
    .toLowerCase()
    .includes(search.toLowerCase());

  const matchesCategory =
    category === "All" ||
    recipe.category === category;

  return matchesSearch && matchesCategory;
});
 /*const filteredRecipes = recipes.filter((recipe) => {
    const matchesSearch = recipe.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" ||
      recipe.category === category;

    return matchesSearch && matchesCategory;
  });*/
  /*const addToFavorites = (recipe) => {
  const favorites =
    JSON.parse(localStorage.getItem("favorites")) || [];

  favorites.push(recipe);

  localStorage.setItem(
    "favorites",
    JSON.stringify(favorites)
  );

  alert(`${recipe.title} added to favorites ❤️`);
};*/
const addToFavorites = (recipe) => {
  const favorites =
    JSON.parse(localStorage.getItem("favorites")) || [];

  const alreadyExists = favorites.find(
    (item) => item.id === recipe.id
  );

  if (alreadyExists) {
    alert(`${recipe.title} is already in favorites ❤️`);
    return;
  }

  favorites.push(recipe);

  localStorage.setItem(
    "favorites",
    JSON.stringify(favorites)
  );

  alert(`${recipe.title} added to favorites ❤️`);
};
const handleLogout = async () => {
  try {
    await signOut(auth);
    navigate("/login");
  } catch (error) {
    console.log(error);
  }
};


  return (
    //<div className="home">
    <div className={darkMode ? "home dark" : "home"}>
      <h1>🍴 Food Recipe App</h1>
       <button onClick={() => navigate("/favorites")}>
  Favorites ❤️
</button>
<button onClick={handleLogout}>
  Logout 🚪
</button>
<button onClick={() => setDarkMode(!darkMode)}>
  {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
</button>

    
      <input
  type="text"
  placeholder="Search recipes..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
/>


<div className="category-buttons">
  <button onClick={() => setCategory("All")}>All</button>

  <button onClick={() => setCategory("Breakfast")}>
    🍳 Breakfast
  </button>

  <button onClick={() => setCategory("Lunch")}>
    🍛 Lunch
  </button>

  <button onClick={() => setCategory("Snacks")}>
    🍟 Snacks
  </button>

  <button onClick={() => setCategory("Juices")}>
    🥤 Juices
  </button>

  <button onClick={() => setCategory("Dinner")}>
    🍽 Dinner
  </button>

  <button onClick={() => setCategory("Sweet")}>
    🍰 Sweet
  </button>
</div>

      <div className="recipe-container">
        {filteredRecipes.map((recipe) => (
          <div className="recipe-card" key={recipe.id}>
            <img src={recipe.image} alt={recipe.title} />

            <h2>{recipe.title}</h2>
          <button onClick={() => addToFavorites(recipe)}>
  Add to Favorites ❤️
</button>
            
            

            
            <button
  onClick={() =>
    navigate("/recipe", {
      state: recipe,
    })
  
  }>

  View Recipe
</button>
</div>
        ))}
</div>
</div>
  );
}


        

            


export default Home;


