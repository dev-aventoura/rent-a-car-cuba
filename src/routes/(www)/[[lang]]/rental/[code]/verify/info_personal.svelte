<script>
	import Input from '$components/framework/form/input.svelte';
	import { _ } from '$language/i18n';
	import { rental } from '$lib/store/rental';
</script>

<div class="flex flex-col gap-5 px-2 mt-5">
	<div class="flex flex-col gap-5 sm:flex-row">
		<div>
			<Input
				disabled={true}
				type="text"
				label={$_('personal.forms.salutation')}
				value={$rental.personal.salutation}
				name="salutation"
			/>
		</div>
		<!-- <Input
			disabled={true}
			type="text"
			label={$_('personal.forms.title')}
			name="title"
			value={$rental.personal.title}
		/> -->
		<!-- </div>
	<div class="flex gap-5"> -->
		<Input
			disabled={true}
			type="text"
			label={$_('personal.forms.name')}
			name="name"
			value={$rental.personal.name}
		/>
		<Input
			disabled={true}
			type="text"
			label={$_('personal.forms.surname')}
			name="surname"
			value={$rental.personal.surname}
		/>
	</div>
	<div class="flex flex-col gap-5 sm:flex-row">
		<Input
			disabled={true}
			type="text"
			label={$_('personal.forms.country')}
			icon="mdi:world"
			value={$rental.personal.country}
		/>
		<Input
			disabled={true}
			type="text"
			label={$_('personal.forms.nationality')}
			icon="mdi:world"
			value={$rental.personal.nationality}
		/>
	</div>
	<div class="flex gap-5">
		<Input
			disabled={true}
			type="text"
			label={$_('personal.forms.address')}
			name="address"
			icon="mdi:address-marker"
			value={$rental.personal.address}
		/>
	</div>
	<div class="flex gap-5">
		<span class="sm:w-[30%]">
			<Input
				disabled={true}
				type="text"
				label={$_('personal.forms.postal')}
				name="zipcode"
				value={$rental.personal.zipcode}
			/>
		</span>
		<span class="sm:w-full">
			<Input
				disabled={true}
				type="text"
				label={$_('personal.forms.location')}
				name="city"
				icon="mdi:city"
				value={$rental.personal.city}
			/>
		</span>
	</div>

	<div class="flex flex-col gap-5 sm:flex-row">
		<Input
			disabled={true}
			type="date"
			label={$_('personal.forms.birthdate')}
			icon="mdi:calendar-week"
			value={$rental.personal.birthdate}
		/>
		<Input
			disabled={true}
			type="text"
			label={$_('personal.forms.phone')}
			icon="mdi:cellphone"
			value={$rental.personal.phone}
		/>
	</div>

	<div class="flex gap-5">
		<Input
			disabled={true}
			type="text"
			label={$_('personal.forms.passport')}
			name="passport"
			icon="mdi:passport"
			value={$rental.personal.passport}
		/>
	</div>

	<div class="flex flex-col gap-5 sm:flex-row">
		<Input
			disabled={true}
			type="text"
			label={$_('personal.forms.email')}
			name="email"
			icon="mdi:email"
			value={$rental.personal.email}
		/>
		<Input
			disabled={true}
			type="text"
			label={$_('personal.forms.flight')}
			name="flight"
			icon="mdi:airplane"
			value={$rental.personal.flight}
		/>
	</div>

	<div class="relative flex flex-col">
		<label
			for="misc"
			class="absolute mb-1 ml-3 -translate-y-[45%] rounded-full bg-gradient-to-t from-transparent to-white to-70% px-1 text-xs text-custom-main"
			>{$_('personal.forms.comments')}
		</label>
		<textarea
			disabled={true}
			value={$rental.personal.message}
			id="Misc"
			class="h-24 p-3 text-xs border rounded-lg focus:outline-custom-main focus:ring-0"
		/>
	</div>
</div>
<!-- <pre class="w-full px-10">{JSON.stringify($rental.personal, null, 2)}</pre> -->
