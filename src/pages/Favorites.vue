<script>
export default {
    name: 'Favorites',
    data() {
        return {
            activeTab: 'companies',
            favorites: {
                companies: [],
                products: [],
            },
            storageKey: 'bizmatch_favorites',
        };
    },
    mounted() {
        this.loadFavorites();
    },
    methods: {
        loadFavorites() {
            try {
                const saved = JSON.parse(localStorage.getItem(this.storageKey) || '{}');
                this.favorites = {
                    companies: Array.isArray(saved.companies) ? saved.companies : [],
                    products: Array.isArray(saved.products) ? saved.products : [],
                };
            } catch (error) {
                console.error('Unable to read saved favorites.', error);
                this.favorites = { companies: [], products: [] };
            }
        },
        saveFavorites() {
            try {
                localStorage.setItem(this.storageKey, JSON.stringify(this.favorites));
            } catch (error) {
                console.error('Unable to save favorites.', error);
            }
        },
        removeCompany(companyId) {
            this.favorites.companies = this.favorites.companies.filter(company =>
                String(company.company_id) !== String(companyId));
            this.saveFavorites();
        },
        sameProduct(first, second) {
            return first.product_id !== undefined
                && first.product_id !== null
                && second.product_id !== undefined
                && second.product_id !== null
                && first.company_id !== undefined
                && first.company_id !== null
                && second.company_id !== undefined
                && second.company_id !== null
                && String(first.product_id) === String(second.product_id)
                && String(first.company_id) === String(second.company_id);
        },
        removeProduct(productToRemove) {
            this.favorites.products = this.favorites.products.filter(product =>
                !this.sameProduct(product, productToRemove));
            this.saveFavorites();
        },
        openCompany(company) {
            if (company.company_id && company.product_id) {
                this.$router.push(`/companydetail/${company.company_id}-${company.product_id}`);
            }
        },
        openProduct(product) {
            if (product.company_id && product.product_id) {
                this.$router.push(`/productdetail/${product.company_id}-${product.product_id}`);
            }
        },
        companySpaces(company) {
            return Array.isArray(company.company_space)
                ? company.company_space.map(space => space.space_name).filter(Boolean).join(', ')
                : '';
        },
        imageUrlAlt(event) {
            event.target.src = '/src/assets/img/default.svg';
        },
    },
};
</script>

<template>
    <main class="favorites-page">
        <div class="favorites-app">
            <header class="favorites-header">
                <router-link to="/home" aria-label="Back to home">
                    <i class="bx bx-left-arrow-alt" aria-hidden="true"></i>
                </router-link>
                <h1>{{ $t("Favorites") }}</h1>
                <router-link to="/products" aria-label="Explore">
                    <i class="bx bx-compass" aria-hidden="true"></i>
                </router-link>
            </header>

            <div class="favorites-content">
                <div class="favorites-tabs" role="tablist" aria-label="Favorite types">
                    <button type="button" role="tab" :aria-selected="activeTab === 'companies'"
                        :class="{ active: activeTab === 'companies' }" @click="activeTab = 'companies'">{{ $t("Companies (") }}{{ favorites.companies.length }})
                    </button>
                    <button type="button" role="tab" :aria-selected="activeTab === 'products'"
                        :class="{ active: activeTab === 'products' }" @click="activeTab = 'products'">{{ $t("Products (") }}{{ favorites.products.length }})
                    </button>
                </div>

                <div v-if="activeTab === 'companies' && favorites.companies.length" class="favorite-company-list">
                    <article v-for="company in favorites.companies" :key="company.company_id"
                        class="favorite-company-card" @click="openCompany(company)" @keydown.enter="openCompany(company)"
                        tabindex="0" role="link">
                        <img :src="company.company_logo || '/src/assets/img/default.svg'"
                            :alt="company.company_name" @error="imageUrlAlt">
                        <span class="favorite-company-info">
                            <strong>{{ company.company_name || 'Company' }}</strong>
                            <small>{{ companySpaces(company) || company.country || 'Business' }}</small>
                        </span>
                        <button type="button" class="favorite-remove" aria-label="Remove company from favorites"
                            @click.stop="removeCompany(company.company_id)"
                            @keydown.enter.stop @keydown.space.stop>
                            <i class="bx bxs-heart" aria-hidden="true"></i>
                        </button>
                    </article>
                </div>
                <div v-else-if="activeTab === 'products' && favorites.products.length" class="favorite-product-list">
                    <article v-for="(product, index) in favorites.products"
                        :key="`${product.company_id}-${product.product_id}-${index}`"
                        class="favorite-product-card" @click="openProduct(product)" @keydown.enter="openProduct(product)"
                        tabindex="0" role="link">
                        <img :src="product.product_logo || '/src/assets/img/default.svg'"
                            :alt="product.product_name" @error="imageUrlAlt">
                        <span class="favorite-product-info">
                            <strong>{{ product.product_name || 'Product' }}</strong>
                            <small>{{ product.company_name || 'Company' }}</small>
                        </span>
                        <button type="button" class="favorite-remove" aria-label="Remove product from favorites"
                            @click.stop="removeProduct(product)"
                            @keydown.enter.stop @keydown.space.stop>
                            <i class="bx bxs-heart" aria-hidden="true"></i>
                        </button>
                    </article>
                </div>
                <div v-else class="favorites-empty">
                    <i class="bx bx-heart" aria-hidden="true"></i>
                    <p>{{ $t("No") }} {{ activeTab }} {{ $t("saved yet.") }}</p>
                    <router-link to="/products">{{ $t("Explore now") }}</router-link>
                </div>
            </div>
        </div>
    </main>
</template>

<style scoped>
.favorites-page {
    min-height: 100dvh;
    background: #f5f7fa;
    color: #172235;
    font-family: 'PlusJakartaSans', 'Helvetica', sans-serif;
}

.favorites-app {
    width: 100%;
    min-height: 100dvh;
    max-width: 600px;
    margin: 0 auto;
    background: #f5f7fa;
}

.favorites-header {
    display: flex;
    height: 58px;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px;
    border-bottom: 1px solid #e1e6ed;
    background: #fff;
}

.favorites-header a {
    display: grid;
    width: 30px;
    height: 34px;
    place-items: center;
    color: #405d83;
    font-size: 21px;
    text-decoration: none;
}

.favorites-header h1 {
    margin: 0;
    color: #172235;
    font-size: 15px;
    font-weight: 700;
}

.favorites-content {
    padding: 14px 14px 30px;
}

.favorites-tabs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    margin-bottom: 10px;
    border-bottom: 1px solid #d7dce4;
}

.favorites-tabs button {
    position: relative;
    min-height: 40px;
    border: 0;
    background: transparent;
    color: #53647b;
    font-size: 11px;
}

.favorites-tabs button.active {
    color: #31435b;
    font-weight: 700;
}

.favorites-tabs button.active::after {
    position: absolute;
    right: 12%;
    bottom: -1px;
    left: 12%;
    height: 2px;
    background: #405d83;
    content: '';
}

.favorite-company-list {
    display: grid;
    gap: 8px;
}

.favorite-company-card,
.favorite-product-card {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 10px;
    background: #fff;
    box-shadow: 0 1px 3px rgb(0 0 0 / 10%);
    cursor: pointer;
}

.favorite-company-card > img {
    width: 38px;
    height: 38px;
    flex: 0 0 38px;
    object-fit: contain;
}

.favorite-company-info,
.favorite-product-info {
    display: grid;
    min-width: 0;
    flex: 1;
    gap: 3px;
}

.favorite-company-info strong,
.favorite-product-info strong {
    overflow: hidden;
    color: #172235;
    font-size: 11px;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.favorite-company-info small,
.favorite-product-info small {
    overflow: hidden;
    color: #66758b;
    font-size: 9px;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.favorite-product-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
}

.favorite-product-card {
    position: relative;
    min-height: 150px;
    flex-direction: column;
    align-items: stretch;
    gap: 5px;
    padding: 9px;
}

.favorite-product-card > img {
    width: 100%;
    height: 92px;
    object-fit: contain;
}

.favorite-remove {
    display: grid;
    width: 28px;
    height: 28px;
    flex: 0 0 28px;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: #fff;
    color: #e6495b;
    font-size: 18px;
}

.favorite-product-card .favorite-remove {
    position: absolute;
    top: 5px;
    right: 5px;
}

.favorites-empty {
    display: grid;
    justify-items: center;
    gap: 8px;
    padding: 65px 15px;
    color: #71819a;
    text-align: center;
}

.favorites-empty > i {
    font-size: 34px;
}

.favorites-empty p {
    margin: 0;
    font-size: 11px;
}

.favorites-empty a {
    color: #2874e8;
    font-size: 11px;
    text-decoration: none;
}
</style>
