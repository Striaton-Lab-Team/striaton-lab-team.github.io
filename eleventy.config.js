import 'dotenv/config'
import { encryptHTML } from 'pagecrypt/core'

export default function (eleventyConfig) {
    eleventyConfig.addPassthroughCopy("./src/css");
    eleventyConfig.addPassthroughCopy("./src/js");
    eleventyConfig.addPassthroughCopy("./src/img");
    eleventyConfig.addPassthroughCopy("./src/fonts");
    eleventyConfig.addPassthroughCopy({ './src/robots.txt': '/robots.txt' });

    eleventyConfig.addTransform("drafts", async function (content, outputPath) {
		const theContent = content;

        if(this.page.inputPath.includes("/drafts/")){
            // Generate a random password without any external dependencies
            const password = process.env.DRAFT_PASSWORD;

            // Write it to a file or send as an HTTPS response.
			const encryptedHTML = await encryptHTML(content, password);
            return encryptedHTML;
		}

        return theContent;
	});

    eleventyConfig.addPairedShortcode("batteryTable", function(rows, console) {
        let json = JSON.parse(rows);
        let output = 
        `<details>
            <summary>${console}</summary>
            <table>
                <thead>
                    <tr>
                        <th>Game</th>
                        <th>Battery</th>
                        <th>Where to Buy</th>
                    </tr>
                </thead>`;

        for(let i = 0; i < json.length; i++) {
            let row = json[i];
            
            output += 
            `
                <tbody>
                    <tr>
                        <td rowspan="${row.battery.length}">
                            <img src="/img/box-sprites/${row.sprite}.png" class="box-sprite">
                            <br>
                            ${row.game}
                        </td>`;
            
            for (let i=0; i<row.battery.length; i++) {
                output +=
                    `<td rowspan="${row.battery.length == 1 ? 1 : row.battery.length - 1}">${row.battery[i]}</td>
                    <td rowspan="${row.battery.length == 1 ? 1 : row.battery.length - 1}">`;

                switch(row.battery[i]) {
                    case row.battery[i].match(/CR1616/)?.input:
                        output += 
                        `<p>
                            <a href="https://www.digikey.com">DigiKey</a>
                        </p>`;
                        break;
                    case row.battery[i].match(/CR2025/)?.input:
                        output +=
                        `<p>
                            <a href="https://www.digikey.com">DigiKey</a>
                        </p>`;
                        break;
                    case "N/A":
                        output += `<p>N/A</p>`;
                        break;
                }
                
                output+=
                            `</td>
                        </tr>`
            }
        }
        output +=
        `
                </tbody>
            </table>
        </details>`;

        return output;
    });

    return {
        dir: {
            input: "src",
            output: "public",
            includes: "_includes",
        },
    };
}