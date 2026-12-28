import { html } from 'https://unpkg.com/lit?module';

import { onSubmit } from '../../middlewears/submit.js';
import { searchItem } from '../../data/item.js';
import { titleChange } from '../../util/title.js';
import { getUser } from '../../util/util.js';
import { notifyNoEvent } from '../notify.js';
import { inputSanitizer } from "../../util/changeElementState.js";

const searchTemplate = (results, isLoading, extention) => html`
    <section class="search">
        <form class="form-group" action="/search" method="post" @submit=${onSearch}>
            <h1>Search Item</h1>
            <input id="item" type="text" class="input-create name" name="name" placeholder="Search by Name...">
            
            <select type="text" name="type">
                <option value="" disabled selected>--Choose product type--</option>
                <option>Container</option>
                <option>Lid</option>
                <option>Handle</option>
            </select>
        
            <select type="text" name="shape">
                <option value="" disabled selected>--Choose product shape--</option>
                <option>Round</option>
                <option>Square</option>
                <option>Rectangular</option>
                <option>Oval</option>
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
                                                <th>Image</th>
                                                <th>Name</th>
                                                <th>Shape</th>
                                                <th>Details</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${results.map((result) => tableTemplate(result, extention))}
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

const tableTemplate = (result, extention) => html`
    <tr>
        <td>
            <img src="${result.image}" width="24">
        </td>
        <td>${result.name}</td>
        <td>${result.shape}</td>
        <td>
            ${extention == 'ipoma'
                ? html`<a href="/details/${result._id}">Details</a>`
                : html`<a href="/item-details/${result._id}">Details</a>`
            }
        </td>
    </tr>
`;

let context = null;

export function searchItemPage(ctx) {
    context = ctx;
    titleChange('Search Item Page');

    ctx.render(searchTemplate());

    inputSanitizer();
}

async function onSearch(event) {
    const { data, form } = onSubmit(event);
    const user = getUser();
    let extention = null;

    if (user != null) {
        extention = user.email.split('@')[1].split('.')[0];
    }
    
    try {
        context.render(searchTemplate('', true, extention));
        
        const results = await searchItem(data);
        
        context.render(searchTemplate(results, false, extention));

        form.reset();
    } catch (error) {
        notifyNoEvent(error);
    }
}