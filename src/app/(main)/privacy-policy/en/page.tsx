import { Languages } from "lucide-react";
import Link from "next/link";
import React from "react";

const Privacy = () => {
	return (
		<div className='px-3 py-24 md:px-12'>
			<div className='flex justify-between'>
				<h1 className='text-3xl'>
					<strong>AvalonCert Privacy Policy</strong>
				</h1>
				<Link
					href='/privacy-policy/pt'
					className='underline max-h-max bg-neutral-800/80 px-3 py-1 rounded-md backdrop-blur-3xl'>
					<div className='flex gap-1 items-center cursor-pointer'>
						<Languages className='size-4' /> pt
					</div>
				</Link>
			</div>
			<p className='text-secondary text-sm mb-3'>Last Updated: 18/02/2025</p>
			<h2 className='text-2xl'>
				<strong>Introduction</strong>
			</h2>
			<p className='text-secondary mb-3'>
				Welcome to AvalonCert – your decentralized digital certification
				platform that utilizes blockchain technology to authenticate and
				register documents. This Privacy Policy explains how we collect, use,
				store, and protect your information when you use our services. By
				accessing and using our platform, you agree to the practices described
				in this document.
			</p>
			<h2 className='text-2xl'>
				<strong> Information We Collect</strong>
			</h2>
			<p className='font-semibold text-lg  my-2'>
				a) Registration and Authentication Data
			</p>
			<ul>
				<li>
					<p className='text-md font-semibold'>Personal Information:</p>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Name, email, profile photo, and any other details provided during
							registration.{" "}
						</li>
					</ul>
				</li>
				<li>
					<p className='text-md font-semibold'>Social Login Data:</p>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Information obtained via social networks (LinkedIn, Facebook,
							etc.) as permitted by your settings.{" "}
						</li>
					</ul>
				</li>
				<li>
					<p className='text-md font-semibold'>Dual Access Requirement:</p>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							To access the dashboard and perform transactions, users must first
							log in via email or social networks{" "}
							<strong>and then connect their digital wallet</strong>. This
							redundancy is necessary to ensure the security and integrity of
							operations on our platform.{" "}
						</li>
					</ul>
				</li>
				<li>
					<p className='text-md font-semibold'>Wallet Data:</p>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							We use <strong>only your wallet address</strong> to conduct
							transactions on the platform.{" "}
							<strong>
								Please note that we will never ask for your private keys
							</strong>
							, as the security of your wallet is solely your responsibility.
						</li>
					</ul>
				</li>
			</ul>
			<h3 className='font-semibold text-lg  my-2'>
				<>b) Transaction and Certification Data</>
			</h3>
			<ul>
				<li>
					<p className='text-md font-semibold'>Certification Details:</p>
					<p className='mb-2'>
						When performing a certification, we collect the following
						information:
					</p>{" "}
					<ul className='space-y-2'>
						<li className='text-secondary'>
							<strong className='text-white'>Institution/Company Name:</strong>
							<br /> Registered on the blockchain with the wallet address
							(captured in a shortened format, e.g., <code>0x12345...6789</code>
							). This data is immutable and cannot be altered—it will always
							appear alongside the institution/company name.{" "}
						</li>
						<li className='text-secondary'>
							<strong className='text-white'>
								Name of Student/Employee/Patient/Document:
							</strong>{" "}
							<br />
							Sourced from the “category” metadata field. This data is
							immutable.{" "}
						</li>
						<li className='text-secondary'>
							<strong className='text-white'>ID/Registration Number:</strong>{" "}
							<br />
							Extracted from the “alphanumericId” metadata field and is also
							immutable.{" "}
						</li>
						<li>
							<strong>Course/Training/Certification Name</strong>{" "}
						</li>
						<li>
							<strong>Completion Date</strong>{" "}
						</li>
						<li>
							<strong>Digital Signature</strong>{" "}
						</li>
						<li>
							<strong>Additional Text</strong>{" "}
						</li>
						<li className='text-secondary'>
							<strong className='text-white'>QR Code Placement:</strong>
							<br /> The chosen location for the QR Code, which is customized
							with the AvalonCert logo (seal) and displays the Numeric ID below.{" "}
						</li>
					</ul>
				</li>
				<li className='mt-2'>
					<em>Note:</em> The mandatory metadata fields include:{" "}
					<ul className='my-2'>
						<li>
							<code>alphanumericId</code> (e.g., &quot;CERT2025001&quot;),{" "}
						</li>
						<li>
							<code>certificateType</code> (e.g., &quot;Graduation&quot;,
							&quot;Declaration&quot;, &quot;Report&quot;, etc.),{" "}
						</li>
						<li>
							<code>category</code> (e.g., &quot;John Doe&quot;,
							&quot;Audit&quot;, &quot;Result&quot;, etc.),{" "}
						</li>
						<li>
							<code>additionalData</code> (extra data).{" "}
						</li>
					</ul>
				</li>
				<li className='text-secondary mb-2'>
					<strong className='text-white'>Immutability of Data:</strong>{" "}
					<ul>
						<li>
							Please note that{" "}
							<strong>
								all data sent to the blockchain is immutable and indelible
							</strong>
							, ensuring the integrity and authenticity of the certificates
							issued.{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Transaction Logs:</strong>{" "}
					<ul>
						<li>
							<p className='text-secondary mb-2'>
								We maintain transaction logs, differentiating between:{" "}
							</p>
							<ul>
								<li className='mb-2 text-secondary'>
									<strong className='text-white'>Unitary Logs:</strong> <br />{" "}
									For individual certifications.{" "}
								</li>
								<li className='mb-2 text-secondary'>
									<strong className='text-white'>Bulk Logs:</strong> <br /> For
									multiple certifications issued at once.{" "}
								</li>
							</ul>
						</li>
					</ul>
				</li>
				<li className='text-secondary mb-2'>
					<strong className='text-white'>Certificate Sharing:</strong>{" "}
					<ul>
						<li>
							Our platform features a share button that enables users to share
							issued certificates on social networks such as LinkedIn and
							Facebook.
						</li>
					</ul>
				</li>
			</ul>
			<h3 className='font-semibold text-lg my-2'>
				<>c) Usage and Navigation Data</>
			</h3>
			<ul>
				<li className='text-secondary mb-2'>
					<strong className='text-white'>
						Cookies and Tracking Technologies:
					</strong>{" "}
					<ul>
						<li>
							We collect information on how you navigate and interact with the
							platform (e.g., IP address, browser type, device information,
							etc.) to enhance your user experience and perform internal
							analysis.
						</li>
					</ul>
				</li>
			</ul>
			<h3 className='font-semibold text-lg my-2'>
				<>d) Third-Party Data</>
			</h3>
			<ul className='mb-2'>
				<li>
					<strong>Mistral AI:</strong>{" "}
					<ul>
						<li className='text-secondary'>
							We use Mistral AI to assist in certificate issuance and to detect
							fraudulent patterns. Mistral AI also guides users on the insertion
							of sensitive data, ensuring that confidential information is
							handled appropriately.
						</li>
					</ul>
				</li>
			</ul>
			<h2 className='text-2xl mb-3'>
				<strong>How We Use Your Information</strong>
			</h2>
			<ul>
				<li>
					<strong>Authentication and Access:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							The data provided during registration and the wallet connection
							ensures secure access to the dashboard and enables the execution
							of transactions.{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Issuance and Verification of Certificates:</strong>{" "}
					<ul className='mb-2'>
						<li className='text-secondary'>
							The data collected during the certification process is used to
							register, authenticate, and verify certificates on the blockchain
							(with deterministic deployment on networks such as Base, ETH,
							Polygon, BSC, and Arbitrum).{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Tokenomics and Transactions:</strong>{" "}
					<ul className='text-secondary mb-2'>
						<li>
							Each certification or transaction on our platform costs{" "}
							<strong>10 AUTHAX tokens</strong>, where:{" "}
							<ul>
								<li>
									<strong>75% of the tokens are burned,</strong>{" "}
								</li>
								<li>
									<strong>25% go to the treasury,</strong>{" "}
								</li>
								<li>
									<strong>5% are allocated to the staking contract.</strong>{" "}
								</li>
							</ul>
						</li>
					</ul>
				</li>
				<li>
					<strong>Service Improvement and Analysis:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							We use usage data and transaction logs for real-time analytics,
							service improvements, and enhancing user experience and security.{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Fraud Prevention:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Mistral AI processes data to identify suspicious patterns and
							prevent fraudulent activities.{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Social Media Sharing:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Users can choose to share their issued certificates on social
							networks (LinkedIn and Facebook) using our built-in sharing
							functionality.
						</li>
					</ul>
				</li>
			</ul>
			<h2 className='text-2xl mb-3'>
				<strong>Data Storage and Security</strong>
			</h2>
			<ul>
				<li>
					<strong>Storage:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Your information is stored on secure servers and, where
							applicable, registered on the blockchain. Data recorded on the
							blockchain remains <strong>immutable and indelible</strong>.{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Security Measures:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							We employ encryption, regular backups, up-to-date security
							protocols, and strict access controls to protect your information
							against unauthorized access, disclosure, or alteration.{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Data Retention:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Your data will be retained for as long as necessary to fulfill the
							purposes outlined in this Policy and as required by applicable
							laws.
						</li>
					</ul>
				</li>
			</ul>
			<h2 className='text-2xl mb-3'>
				<strong>Data Sharing and Transfer</strong>
			</h2>
			<ul>
				<li>
					<strong>With Third Parties and Partners:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							We share your information with trusted partners, such as Mistral
							AI, solely for fraud prevention and security analysis purposes.{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Legal Obligations:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							We may disclose your information if required by law or in response
							to legal processes, government investigations, or to protect the
							rights, security, or property of AvalonCert or third parties.{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>International Data Transfers:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							In some instances, data may be transferred to servers outside your
							country of residence, always in compliance with international data
							protection laws (e.g., LGPD, GDPR).
						</li>
					</ul>
				</li>
			</ul>
			<h2 className='text-2xl mb-3'>
				<strong>Your Rights</strong>
			</h2>
			<p className='mb-3'>You have the following rights regarding your data:</p>
			<ul className='space-y-2'>
				<li className='text-secondary'>
					<strong className='text-white'>Access:</strong> Request a copy of the
					personal information we hold about you.{" "}
				</li>
				<li className='text-secondary'>
					<strong className='text-white'>Correction:</strong> Update or correct
					any inaccurate or incomplete information.{" "}
				</li>
				<li className='text-secondary'>
					<strong className='text-white'>Deletion:</strong> Request the deletion
					of your personal data, subject to legal obligations for data
					retention.{" "}
				</li>
				<li className='text-secondary'>
					<strong className='text-white'>Portability:</strong> Request the
					transfer of your data to another service or platform.{" "}
				</li>
				<li className='text-secondary'>
					<strong className='text-white'>Withdrawal of Consent:</strong>{" "}
					Withdraw your consent for data processing at any time, without
					affecting the lawfulness of previous processing.
				</li>
			</ul>
			<p className='text-secondary mb-3'>
				To exercise any of these rights, please contact us using the information
				provided in the Contact section below.
			</p>
			<h2 className='text-2xl mb-3'>
				<strong>Cookies and Tracking Technologies</strong>
			</h2>
			<p className='mb-2'>We use cookies and similar technologies to:</p>
			<ul className='text-secondary space-y-3'>
				<li>
					<strong className='text-white'>Enhance User Experience:</strong> Store
					preferences and personalize your navigation.{" "}
				</li>
				<li>
					<strong className='text-white'>Usage Analysis:</strong> Collect data
					that helps us understand how you interact with the platform.{" "}
				</li>
				<li>
					<strong className='text-white'>Advertising and Partnerships:</strong>{" "}
					In certain cases, to deliver personalized content and advertisements.
				</li>
			</ul>
			<p className='text-secondary my-2'>
				You can manage your cookie preferences through your browser settings.
			</p>
			<h2 className='text-2xl mb-3'>
				<strong>Changes to This Policy</strong>
			</h2>
			<p className='text-secondary mb-2'>
				We may update this Privacy Policy periodically to reflect changes in our
				practices or in response to legal requirements. Significant changes will
				be communicated to users via on-platform notifications or email.
			</p>
			<h2 className='text-2xl mb-3'>
				<strong>Contact Us</strong>
			</h2>
			<p className='text-secondary'>
				If you have any questions, requests, or wish to exercise your rights
				regarding your personal data, please contact us:
			</p>
			<ul className='mb-3'>
				<li>
					<strong>Email:</strong>{" "}
					<a
						href='mailto:support@avaloncert.org'
						className='underline text-secondary'>
						support@avaloncert.org
					</a>{" "}
				</li>
				<li>
					<strong>Other Channels:</strong> Telegram -{" "}
					<a
						href='https://t.me/avaloncert'
						target='_blank'
						className='underline text-secondary'>
						@AvalonCert
					</a>
				</li>
			</ul>
			<hr />
			<p className='mt-2 text-secondary font-medium'>
				This Privacy Policy is designed to offer complete transparency regarding
				how we handle your data, reinforcing our commitment to the security,
				integrity, and privacy of all user information. If you have any
				questions or need further clarification, please do not hesitate to
				contact us.
			</p>
		</div>
	);
};

export default Privacy;
