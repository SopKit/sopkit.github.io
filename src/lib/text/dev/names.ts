/** Common given names and family names by region. They are joined at random, so a result can still be the name of a real person. */

interface NameSet {
	label: string;
	female: string;
	male: string;
	family: string;
	/** Chinese, Japanese and Korean names start with the family name at home. */
	familyFirst?: boolean;
	/** Family names of women that differ. */
	familyFemale?: (name: string) => string;
}

export const REGIONS: Record<string, NameSet> = {
	english: {
		label: "English",
		female: "Abigail Alice Amelia Amy Anna Beth Charlotte Chloe Claire Daisy Eleanor Elizabeth Ella Emily Emma Evelyn Freya Georgia Grace Hannah Harriet Hazel Holly Isabella Ivy Jane Jessica Julia Kate Laura Lily Lucy Madeline Maisie Margaret Mary Megan Mia Molly Naomi Olivia Phoebe Poppy Rachel Rebecca Rose Ruby Ruth Sarah Scarlett Sophie Stella Violet Zoe",
		male: "Aaron Adam Alexander Andrew Arthur Benjamin Caleb Charles Charlie Christopher Daniel David Dylan Edward Elliot Ethan Felix Finn Frederick George Harry Henry Hugo Isaac Jack Jacob James Jasper Joel John Joseph Joshua Leo Liam Logan Lucas Luke Mason Matthew Max Michael Nathan Noah Oliver Oscar Owen Patrick Peter Robert Samuel Theodore Thomas Toby William",
		family: "Adams Allen Bailey Baker Barnes Bell Bennett Brooks Brown Carter Clark Collins Cook Cooper Cox Davis Edwards Evans Fisher Foster Gibson Gray Green Hall Harris Hill Hughes Jackson Jenkins Johnson Jones Kelly King Lewis Marshall Martin Mason Miller Mitchell Moore Morgan Morris Murphy Parker Phillips Price Reed Richardson Roberts Robinson Russell Scott Shaw Smith Stewart Taylor Thompson Turner Walker Ward Watson White Williams Wilson Wood Wright Young",
	},
	indian: {
		label: "Indian",
		female: "Aadhya Aarti Aditi Amrita Ananya Anjali Anushka Asha Avni Bhavna Chitra Deepa Deepika Divya Diya Gauri Geeta Isha Ishita Jaya Jyoti Kajal Kavita Kavya Khushi Kiran Lakshmi Lata Madhuri Manisha Meera Megha Naina Nandini Neha Nidhi Nisha Pallavi Pooja Priya Radha Rekha Riya Roshni Sakshi Sangeeta Saraswati Shalini Shreya Simran Smita Sneha Sunita Swati Tanvi Trisha Usha Vandana Vidya",
		male: "Aarav Abhishek Aditya Ajay Akash Aman Amit Anand Anil Arjun Arnav Aryan Ashok Atul Bharat Chirag Deepak Dev Dhruv Gaurav Gopal Harish Harsh Hemant Ishaan Jay Kabir Karan Kartik Krishna Kunal Manish Mohan Mukesh Naveen Nikhil Nitin Pankaj Pranav Prakash Rahul Raj Rajesh Rakesh Ravi Rohan Rohit Sachin Sahil Sandeep Sanjay Shivam Siddharth Suresh Tarun Varun Vijay Vikas Vikram Vivek Yash",
		family: "Agarwal Banerjee Bhat Bhatt Bose Chatterjee Chauhan Chopra Choudhary Das Desai Deshmukh Dubey Dutta Gandhi Ghosh Gill Goswami Gupta Hegde Iyer Jain Jha Joshi Kapoor Kaur Khanna Kulkarni Kumar Mahato Malhotra Mehta Menon Mishra Mukherjee Munda Naidu Nair Oraon Pandey Patel Patil Pillai Prasad Rao Rathore Reddy Roy Saxena Sen Shah Sharma Shetty Singh Sinha Srivastava Thakur Tiwari Tripathi Varma Verma Yadav",
	},
	arabic: {
		label: "Arabic",
		female: "Aisha Amal Amina Amira Asma Dalia Dina Fatima Hala Hana Huda Iman Jamila Khadija Laila Lamia Lina Mariam Maha Mona Nadia Noor Rania Rasha Reem Rima Salma Samira Sara Shereen Sumaya Yasmin Zahra Zainab",
		male: "Abdullah Adel Ahmed Ali Amir Anwar Bilal Faisal Farid Hamza Hassan Hisham Hussein Ibrahim Idris Ismail Jamal Karim Khalid Mahmoud Majid Mohammed Mustafa Nabil Nasser Omar Rashid Salem Sami Tariq Walid Yasser Youssef Ziad",
		family: "Abbas Abdallah Al-Amin Al-Ansari Al-Farsi Al-Hashimi Al-Masri Al-Najjar Al-Rashid Al-Sayed Awad Aziz Barakat Darwish Farah Haddad Hakim Hamdan Hariri Hijazi Khalil Khoury Mansour Nasr Qasim Rahman Sabbagh Saleh Shaheen Suleiman Tamimi Yassin Zaki",
	},
	chinese: {
		label: "Chinese (pinyin)",
		female: "Ai Chunhua Fang Fen Hong Hua Hui Jiayi Jing Juan Lan Li Lihua Lin Ling Mei Min Na Ning Qian Rui Shu Ting Wen Xia Xiaoling Xinyi Xue Yan Yifan Ying Yue Yun Zhen",
		male: "Bin Bo Chao Cheng Dawei Feng Gang Guang Hai Hao Haoran Hong Jian Jianguo Jie Jun Kai Lei Liang Long Ming Peng Ping Qiang Tao Tian Wei Xiang Yang Yichen Yong Yu Zhiqiang Zihan",
		family: "Cai Chen Cheng Deng Ding Du Fan Feng Gao Guo Han He Hu Huang Jiang Li Liang Lin Liu Lu Luo Ma Pan Peng Song Sun Tang Wang Wei Wu Xiao Xie Xu Yang Ye Yu Yuan Zhang Zhao Zheng Zhou Zhu",
		familyFirst: true,
	},
	french: {
		label: "French",
		female: "Agathe Alice Amélie Anaïs Camille Capucine Charlotte Chloé Claire Clémence Élise Élodie Emma Gabrielle Hélène Inès Jeanne Juliette Justine Léa Léonie Louise Lucie Madeleine Manon Margaux Marie Mathilde Noémie Océane Pauline Romane Sophie Valentine Zoé",
		male: "Adrien Alexandre Antoine Arthur Baptiste Bastien Benoît Clément Damien Émile Étienne Florian François Gabriel Guillaume Hugo Jean Jules Julien Laurent Léo Louis Luc Lucas Mathieu Maxime Nicolas Olivier Paul Pierre Raphaël Rémi Théo Thomas Victor Yann",
		family: "Aubert Barbier Bernard Bertrand Blanc Bonnet Boyer Brun Caron Chevalier Clément David Dubois Dufour Dumas Dupont Durand Faure Fontaine Fournier Gauthier Girard Guérin Lambert Laurent Lefèvre Legrand Lemaire Leroy Marchand Martin Mercier Michel Moreau Morel Petit Renard Richard Robert Rousseau Roux Simon Thomas Vincent",
	},
	german: {
		label: "German",
		female: "Anja Anna Annika Barbara Birgit Charlotte Christina Clara Emilia Emma Eva Frieda Greta Hannah Heike Helga Ida Ingrid Johanna Julia Karin Katharina Klara Lea Lena Lina Lotte Luisa Marie Marlene Mathilda Nele Petra Sabine Sophie Ursula",
		male: "Andreas Anton Benedikt Bernd Christian Daniel Dieter Emil Erik Felix Florian Frank Franz Friedrich Fritz Georg Hans Heinrich Jakob Jan Jonas Jürgen Karl Klaus Konrad Lars Leon Lukas Markus Matthias Maximilian Moritz Niklas Oskar Otto Paul Stefan Uwe Wolfgang",
		family: "Bauer Becker Braun Fischer Frank Friedrich Fuchs Graf Groß Günther Hahn Hartmann Herrmann Hoffmann Huber Jung Kaiser Keller Klein Koch König Köhler Krause Krüger Lang Lehmann Maier Meyer Möller Müller Neumann Peters Richter Roth Schäfer Schmidt Schneider Schröder Schulz Schwarz Vogel Wagner Weber Weiß Werner Winkler Wolf Zimmermann",
	},
	japanese: {
		label: "Japanese",
		female: "Ai Aiko Akari Akiko Asuka Ayaka Ayumi Chiyo Emi Emiko Hana Haruka Hinata Keiko Kumiko Mai Mana Megumi Mika Misaki Miyu Naoko Natsuki Reiko Rin Sakura Sayaka Tomoko Yoko Yui Yuki Yumi",
		male: "Akira Daiki Daisuke Haruto Hayato Hideo Hiroshi Hiroto Ichiro Jun Kaito Kazuki Kenji Kenta Kota Makoto Masato Minato Naoki Osamu Ren Ryo Ryota Satoshi Shinji Shota Sota Takashi Takumi Tatsuya Tomohiro Yamato Yuta Yuto",
		family: "Abe Aoki Endo Fujita Fukuda Goto Hasegawa Hashimoto Hayashi Honda Ikeda Inoue Ishii Ishikawa Ito Kato Kimura Kobayashi Kondo Maeda Matsumoto Mori Murakami Nakajima Nakamura Nishimura Ogawa Okada Ota Saito Sakamoto Sasaki Sato Shimizu Suzuki Takahashi Tanaka Ueda Watanabe Yamada Yamaguchi Yamamoto Yoshida",
	},
	korean: {
		label: "Korean",
		female: "Areum Bo-ra Chae-won Da-eun Eun-ji Eun-seo Ga-eun Ha-eun Ha-yoon Hye-jin Hyun-joo Ji-eun Ji-min Ji-woo Ji-yeon Mi-kyung Min-ji Min-seo Na-young Seo-hyun Seo-yeon Seo-yoon So-yeon Soo-ah Soo-jin Su-bin Ye-jin Yoo-jin Yu-na",
		male: "Chan-woo Do-hyun Do-yoon Dong-hyun Eun-woo Ha-joon Hyun-woo Jae-hyun Jae-won Ji-ho Ji-hoon Ji-hu Joon-ho Joo-won Kyung-soo Min-ho Min-jae Min-jun Min-kyu Sang-hoon Seo-jun Seong-min Seung-hyun Si-woo Su-ho Tae-hyung Woo-jin Yong-ho Young-ho",
		family: "Ahn Bae Baek Cha Cho Choi Chung Han Heo Hong Hwang Jang Jeon Jeong Jin Joo Kang Kim Kwon Lee Lim Min Moon Nam Noh Oh Park Ryu Seo Shin Song Yang Yoo Yoon",
		familyFirst: true,
	},
	nigerian: {
		label: "Nigerian",
		female: "Abimbola Adaeze Adaobi Aisha Amaka Amina Bisi Blessing Bolanle Chiamaka Chidinma Chinwe Ebele Folake Funmilayo Halima Hauwa Ifeoma Kemi Ngozi Nkechi Nneka Olufunke Oluchi Ronke Temitope Titilayo Uche Yetunde Zainab",
		male: "Abdullahi Adebayo Adewale Ahmed Babatunde Chidi Chinedu Chukwuemeka Emeka Femi Ibrahim Ifeanyi Ikenna Kelechi Kunle Musa Nnamdi Obinna Oluwaseun Olumide Rotimi Segun Sola Tobi Tunde Uchenna Umar Usman Yakubu Yusuf",
		family: "Abubakar Adebayo Adeleke Adeyemi Afolabi Akande Balogun Bello Danjuma Eze Garba Ibrahim Igwe Iwu Lawal Mohammed Musa Nnadi Nwosu Obi Ogunleye Okafor Okeke Okonkwo Okoro Oladipo Olaniyan Onyeka Sani Usman",
	},
	russian: {
		label: "Russian",
		female: "Alexandra Alina Anastasia Anna Daria Ekaterina Elena Galina Irina Ksenia Lara Larisa Lyubov Marina Maria Nadezhda Natalia Nina Oksana Olga Polina Sofia Svetlana Tamara Tatiana Valentina Vera Veronika Yulia Zoya",
		male: "Alexander Alexei Anatoly Andrei Anton Artyom Boris Denis Dmitry Evgeny Fyodor Grigory Igor Ivan Kirill Konstantin Leonid Maxim Mikhail Nikita Nikolai Oleg Pavel Pyotr Roman Sergei Stanislav Vadim Viktor Vladimir Yuri",
		family: "Belov Bogdanov Volkov Vorobyov Golubev Egorov Zaitsev Ivanov Kiselyov Kozlov Kuznetsov Lebedev Makarov Medvedev Mikhailov Morozov Nikitin Nikolaev Novikov Orlov Pavlov Petrov Popov Romanov Semyonov Smirnov Sokolov Solovyov Stepanov Tarasov Fedorov Frolov",
		familyFemale: (name) => `${name}a`,
	},
	spanish: {
		label: "Spanish",
		female: "Alba Alejandra Ana Andrea Beatriz Camila Carla Carmen Carolina Catalina Claudia Cristina Daniela Elena Emilia Gabriela Inés Irene Isabel Jimena Julieta Laura Lucía Luisa Marina Marta Natalia Paula Pilar Regina Renata Rocío Rosa Sara Silvia Sofía Teresa Valentina Valeria Victoria Ximena",
		male: "Adrián Alberto Alejandro Álvaro Andrés Ángel Antonio Carlos César Daniel David Diego Eduardo Emilio Enrique Esteban Felipe Fernando Francisco Gabriel Gonzalo Hugo Ignacio Iván Javier Jorge José Juan Julián Luis Manuel Marcos Mateo Miguel Nicolás Pablo Rafael Ricardo Santiago Sergio Tomás",
		family: "Aguilar Álvarez Blanco Cabrera Castillo Castro Cruz Delgado Díaz Domínguez Fernández Flores García Gómez González Gutiérrez Hernández Herrera Jiménez López Marín Martínez Medina Méndez Molina Morales Moreno Muñoz Navarro Núñez Ortega Ortiz Peña Pérez Ramírez Ramos Reyes Rivera Rojas Romero Ruiz Sánchez Santos Silva Torres Vargas Vázquez Vega",
	},
};

export type NameParts = "full" | "given" | "family";
export interface NameOptions {
	region: string;
	gender: "any" | "female" | "male";
	parts: NameParts;
	count: number;
	/** Only names that begin with this letter. */
	letter?: string;
	/** Family name first where that is the custom. */
	homeOrder?: boolean;
}

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase();

function below(limit: number): number {
	const top = Math.floor(0x1_0000_0000 / limit) * limit;
	const box = new Uint32Array(1);
	do crypto.getRandomValues(box);
	while (box[0] >= top);
	return box[0] % limit;
}

export interface MadeName {
	name: string;
	gender: "female" | "male" | "";
}

/** Names without repeats. When fewer exist than asked for, all of them come back. */
export function makeNames({ region, gender, parts, count, letter = "", homeOrder = false }: NameOptions): { names: MadeName[]; possible: number } {
	const sets = region === "any" ? Object.values(REGIONS) : [REGIONS[region]];
	const start = plain(letter.trim().slice(0, 1));
	const pools = sets.flatMap((set) =>
		(gender === "any" ? (["female", "male"] as const) : [gender]).map((kind) => {
			const family = set.family.split(" ").map((name) => (kind === "female" && set.familyFemale ? set.familyFemale(name) : name));
			const given = set[kind].split(" ");
			const fits = (name: string) => !start || plain(name).startsWith(start);
			const swap = homeOrder && set.familyFirst;
			// The letter applies to the name that is shown first.
			return { kind, swap, given: parts === "family" || (parts === "full" && swap) ? given : given.filter(fits), family: parts === "family" || (parts === "full" && swap) ? family.filter(fits) : family };
		}),
	);
	const all = new Map<string, MadeName>();
	const possible = pools.reduce((sum, pool) => sum + (parts === "given" ? pool.given.length : parts === "family" ? pool.family.length : pool.given.length * pool.family.length), 0);
	if (!possible) throw new Error(`No name in this list begins with ${start}.`);
	const build = (pool: (typeof pools)[number], given: string, family: string): MadeName => ({ name: parts === "given" ? given : parts === "family" ? family : pool.swap ? `${family} ${given}` : `${given} ${family}`, gender: parts === "family" ? "" : pool.kind });
	const full = pools.filter((pool) => (parts === "family" || pool.given.length) && (parts === "given" || pool.family.length));
	if (count * 2 < possible) {
		// Every region has the same chance, whatever the length of its list.
		for (let tries = 0; all.size < count && tries < count * 60; tries++) {
			const pool = full[below(full.length)];
			const made = build(pool, pool.given[below(pool.given.length)] ?? "", pool.family[below(pool.family.length)] ?? "");
			if (!all.has(made.name)) all.set(made.name, made);
		}
		return { names: [...all.values()], possible };
	}
	for (const pool of full) for (const given of parts === "family" ? [""] : pool.given) for (const family of parts === "given" ? [""] : pool.family) {
		const made = build(pool, given, family);
		if (!all.has(made.name)) all.set(made.name, made);
	}
	const list = [...all.values()];
	for (let i = list.length - 1; i > 0; i--) {
		const k = below(i + 1);
		[list[i], list[k]] = [list[k], list[i]];
	}
	return { names: list.slice(0, count), possible: list.length };
}
