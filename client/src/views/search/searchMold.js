import { html } from 'https://unpkg.com/lit?module';

import { onSubmit } from '../../middlewears/submit.js';
import { searchMold } from '../../data/mold.js';
import { titleChange } from '../../util/title.js';
import { notifyNoEvent } from '../notify.js';
import { inputSanitizer } from "../../util/changeElementState.js";

const searchTemplate = (results, isLoading) => html`
    <section class="search">
        <form class="form-group" action="/search" method="post" @submit=${onSearch}>
            <h1>Search Mold</h1>
            <input id="item" type="text" class="input-create name" name="name" placeholder="Search by Item name...">
            <input id="mold-nr" type="text" class="input-create name" name="serialNumber" placeholder="Search by mold number...">
            <input id="hr-ser" type="text" class="input-create name" name="hotRunnerSer" placeholder="Search by hot-runner number...">

            <select type="text" name="hotRunnerMan">
                <option value="" disabled selected>Search by Hot-Runner Maker</option>
                <option>DME</option>
                <option>Maenner</option>
                <option>Mold Masters</option>
                <option>Husky</option>
            </select>
            
            <button type="submit" class="searchbtn">Search</button>
        </form>

        <div class="wrap-table">
            ${isLoading
                ? html`<h3>Loading &hellip;</h3>`
                : html`
                    ${Array.isArray(results) == true
                        ? html`
                            ${results.length > 0
                                ? html`
                                    <h2 class="results-title">Search Results</h2>
                                    <table class="right-table">
                                        <thead>
                                            <tr>
                                                <th>Item name</th>
                                                <th>Mold number</th>
                                                <th>Details</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${results.map((result) => tableTemplate(result))}
                                        </tbody>
                                    </table>
                                `
                                : html`
                                    <div class="no-match">
                                        <p>No match was found!</p>
                                    </div>
                                `
                            }
                        `
                        : ''
                    }
                `
            }
        </div>
    </section>
`;

const tableTemplate = (result) => html`
    <tr>
        <td>${result.name}</td>
        <td>${result.serialNumber}</td>
        <td>
            <a href="/details/${result._itemId}">Details</a>
        </td>
    </tr>
`;

// const moldTemplate = (result) => html`
//     <div class="result">
//         <div class="card">
//             <div class="info">
//                 <p class="meme-title">${result.name}</p>
//             </div>
//             <div id="data-buttons">
//                 <a class="button" href="/details/${result._itemId}">Details</a>
//             </div>
//         </div>
//     </div>
// `;

let context = null;

export function searchMoldPage(ctx) {
    context = ctx;
    titleChange('Search Item Page');

    ctx.render(searchTemplate());

    inputSanitizer();
}

async function onSearch(event) {
    const { data, form } = onSubmit(event);
    
    try {
        context.render(searchTemplate('', true));
        
        const results = await searchMold(data);
        
        context.render(searchTemplate(results, false));

        form.reset();
    } catch (error) {
        notifyNoEvent(error);
    }
}